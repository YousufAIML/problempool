import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': 'https://problempool.tech',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const PACKS: Record<string, { credits: number; amount: number }> = {
  basic: { credits: 100, amount: 4900 },
  standard: { credits: 300, amount: 9900 },
  pro: { credits: 700, amount: 19900 },
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })

  try {
    // ── Bug #2 Fix: Read user identity from JWT, never from client body ─────
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(
        JSON.stringify({ message: 'Unauthorized' }),
        { status: 401, headers: { ...cors, 'Content-Type': 'application/json' } }
      )
    }

    const supabaseUser = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    )

    const { data: { user }, error: authErr } = await supabaseUser.auth.getUser()
    if (authErr || !user) {
      console.error('Auth error:', authErr?.message)
      return new Response(
        JSON.stringify({ message: 'Unauthorized' }),
        { status: 401, headers: { ...cors, 'Content-Type': 'application/json' } }
      )
    }

    const user_id = user.id  // ← Trusted source; ignore any user_id in body

    const { pack_id } = await req.json()

    if (!pack_id) {
      return new Response(
        JSON.stringify({ message: 'Missing pack_id' }),
        { status: 400, headers: { ...cors, 'Content-Type': 'application/json' } }
      )
    }

    const pack = PACKS[pack_id]
    if (!pack) {
      return new Response(
        JSON.stringify({ message: 'Invalid pack' }),
        { status: 400, headers: { ...cors, 'Content-Type': 'application/json' } }
      )
    }

    const KEY_ID = Deno.env.get('RAZORPAY_KEY_ID')!
    const KEY_SECRET = Deno.env.get('RAZORPAY_KEY_SECRET')!
    // NO credential logging ever
    const credentials = btoa(`${KEY_ID}:${KEY_SECRET}`)

    const receipt = `pp_${pack_id}_${Date.now()}`

    const r = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${credentials}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: pack.amount,
        currency: 'INR',
        receipt,
        notes: { user_id, pack_id },
      }),
    })

    const order = await r.json()

    if (!r.ok) {
      console.error('Razorpay order creation failed:', r.status, order?.error?.description)
      return new Response(
        JSON.stringify({ message: order.error?.description ?? 'Order creation failed' }),
        { status: 400, headers: { ...cors, 'Content-Type': 'application/json' } }
      )
    }

    // Persist the pending order so verify-payment can look up user_id server-side
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )
    const { error: dbErr } = await supabase.from('pending_orders').insert({
      order_id: order.id,
      user_id,            // ← Comes from verified JWT, not client body
      pack_id,
      amount: pack.amount,
      credits: pack.credits,
    })
    if (dbErr) {
      console.error('Failed to persist pending_order:', dbErr.message)
    }

    return new Response(
      JSON.stringify({ order_id: order.id, amount: order.amount }),
      { headers: { ...cors, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    console.error('Unexpected error in create-order:', err)
    return new Response(
      JSON.stringify({ message: 'Internal server error' }),
      { status: 500, headers: { ...cors, 'Content-Type': 'application/json' } }
    )
  }
})
