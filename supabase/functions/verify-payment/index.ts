import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { crypto } from 'https://deno.land/std@0.168.0/crypto/mod.ts'

const cors = {
  'Access-Control-Allow-Origin': 'https://problempool.tech',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })

  try {
    const body = await req.json()
    const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = body

    // Validate required fields — do NOT accept user_id or pack_id from client
    if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature) {
      return new Response(
        JSON.stringify({ message: 'Missing required payment fields' }),
        { status: 400, headers: { ...cors, 'Content-Type': 'application/json' } }
      )
    }

    const secret = Deno.env.get('RAZORPAY_KEY_SECRET')
    if (!secret) {
      console.error('RAZORPAY_KEY_SECRET not set')
      return new Response(
        JSON.stringify({ message: 'Server configuration error' }),
        { status: 500, headers: { ...cors, 'Content-Type': 'application/json' } }
      )
    }

    // 1. Verify Razorpay HMAC signature
    const signatureBody = `${razorpay_order_id}|${razorpay_payment_id}`
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    )
    const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(signatureBody))
    const computed = Array.from(new Uint8Array(sig))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('')

    if (computed !== razorpay_signature) {
      console.error('Signature mismatch for order:', razorpay_order_id)
      return new Response(
        JSON.stringify({ message: 'Invalid payment signature' }),
        { status: 400, headers: { ...cors, 'Content-Type': 'application/json' } }
      )
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // 2. Idempotency — check if this payment was already processed
    const { data: existing } = await supabase
      .from('processed_payments')
      .select('payment_id')
      .eq('payment_id', razorpay_payment_id)
      .single()

    if (existing) {
      // Already processed — return success (idempotent)
      console.log('Payment already processed:', razorpay_payment_id)
      return new Response(
        JSON.stringify({ success: true, already_processed: true }),
        { headers: { ...cors, 'Content-Type': 'application/json' } }
      )
    }

    // 3. Look up user_id and credits from our own DB — never trust client body
    const { data: pendingOrder, error: orderErr } = await supabase
      .from('pending_orders')
      .select('user_id, pack_id, credits')
      .eq('order_id', razorpay_order_id)
      .single()

    if (orderErr || !pendingOrder) {
      console.error('Pending order not found for order_id:', razorpay_order_id, orderErr?.message)
      return new Response(
        JSON.stringify({ message: 'Order not found. Contact support with payment ID: ' + razorpay_payment_id }),
        { status: 404, headers: { ...cors, 'Content-Type': 'application/json' } }
      )
    }

    const { user_id, pack_id, credits } = pendingOrder

    // 4. Mark payment as processed BEFORE adding credits (prevents double-credit on retry)
    const { error: dedupErr } = await supabase
      .from('processed_payments')
      .insert({ payment_id: razorpay_payment_id, order_id: razorpay_order_id, user_id })

    if (dedupErr) {
      // Unique constraint violation = already processed by a concurrent request
      console.log('Concurrent duplicate prevented for:', razorpay_payment_id)
      return new Response(
        JSON.stringify({ success: true, already_processed: true }),
        { headers: { ...cors, 'Content-Type': 'application/json' } }
      )
    }

    // 5. Add credits to the correct user (from DB, not client)
    const { error: rpcError } = await supabase.rpc('add_credits', {
      p_user_id: user_id,
      p_amount: credits,
      p_reason: `Purchased ${pack_id} pack (${razorpay_payment_id})`,
    })

    if (rpcError) {
      console.error('add_credits RPC failed:', rpcError.message)
      // Don't remove the processed_payments row — manual recovery is safer than double-credit
      return new Response(
        JSON.stringify({ message: 'Credits failed to apply. Contact support with: ' + razorpay_payment_id }),
        { status: 500, headers: { ...cors, 'Content-Type': 'application/json' } }
      )
    }

    // 6. Clean up the pending order
    await supabase.from('pending_orders').delete().eq('order_id', razorpay_order_id)

    console.log(`Payment verified: ${credits} credits added to user ${user_id} via ${razorpay_payment_id}`)

    return new Response(
      JSON.stringify({ success: true, credits_added: credits }),
      { headers: { ...cors, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    console.error('Unexpected error in verify-payment:', err)
    return new Response(
      JSON.stringify({ message: 'Internal server error' }),
      { status: 500, headers: { ...cors, 'Content-Type': 'application/json' } }
    )
  }
})
