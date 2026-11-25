import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { crypto } from 'https://deno.land/std@0.168.0/crypto/mod.ts'

// This endpoint is called by Razorpay's servers (not the browser).
// Register it in your Razorpay dashboard under Webhooks.
// Set the webhook secret in Supabase secrets as RAZORPAY_WEBHOOK_SECRET.

serve(async (req) => {
  try {
    // Razorpay sends signature in this header
    const razorpaySignature = req.headers.get('x-razorpay-signature')
    if (!razorpaySignature) {
      return new Response('Missing signature', { status: 400 })
    }

    const rawBody = await req.text()

    const webhookSecret = Deno.env.get('RAZORPAY_WEBHOOK_SECRET')
    if (!webhookSecret) {
      console.error('RAZORPAY_WEBHOOK_SECRET not set')
      return new Response('Server configuration error', { status: 500 })
    }

    // Verify webhook signature
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(webhookSecret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    )
    const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(rawBody))
    const computed = Array.from(new Uint8Array(sig))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('')

    if (computed !== razorpaySignature) {
      console.error('Webhook signature mismatch')
      return new Response('Invalid signature', { status: 400 })
    }

    const event = JSON.parse(rawBody)

    // Only handle successful payment events
    if (event.event !== 'payment.captured') {
      return new Response('Event ignored', { status: 200 })
    }

    const payment = event.payload?.payment?.entity
    const payment_id = payment?.id
    const order_id = payment?.order_id

    if (!payment_id || !order_id) {
      return new Response('Missing payment data', { status: 400 })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // Idempotency check
    const { data: existing } = await supabase
      .from('processed_payments')
      .select('payment_id')
      .eq('payment_id', payment_id)
      .single()

    if (existing) {
      console.log('Webhook: payment already processed:', payment_id)
      return new Response('OK', { status: 200 })
    }

    // Look up user_id and credits from our DB — never trust webhook body
    const { data: pendingOrder, error: orderErr } = await supabase
      .from('pending_orders')
      .select('user_id, pack_id, credits')
      .eq('order_id', order_id)
      .single()

    if (orderErr || !pendingOrder) {
      console.error('Webhook: pending order not found for order_id:', order_id)
      return new Response('Order not found', { status: 404 })
    }

    const { user_id, pack_id, credits } = pendingOrder

    // Mark as processed first (idempotency lock)
    const { error: dedupErr } = await supabase
      .from('processed_payments')
      .insert({ payment_id, order_id, user_id })

    if (dedupErr) {
      console.log('Webhook: concurrent duplicate prevented:', payment_id)
      return new Response('OK', { status: 200 })
    }

    // Add credits
    const { error: rpcError } = await supabase.rpc('add_credits', {
      p_user_id: user_id,
      p_amount: credits,
      p_reason: `Purchased ${pack_id} pack (${payment_id}) via webhook`,
    })

    if (rpcError) {
      console.error('Webhook: add_credits failed:', rpcError.message)
      return new Response('Credits failed', { status: 500 })
    }

    await supabase.from('pending_orders').delete().eq('order_id', order_id)

    console.log(`Webhook: ${credits} credits added to user ${user_id}`)
    return new Response('OK', { status: 200 })
  } catch (err) {
    console.error('Webhook error:', err)
    return new Response('Internal server error', { status: 500 })
  }
})
