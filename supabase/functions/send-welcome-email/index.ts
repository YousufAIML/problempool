import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

// Fix: HTML-escape all user-supplied values before injecting into email HTML
function escape(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

serve(async (req) => {
  const cors = corsHeaders(req)
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })

  try {
    // Require a valid user JWT and derive the recipient from the verified user
    // so this endpoint cannot be abused as an open email relay.
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ message: 'Unauthorized' }), {
        status: 401,
        headers: { ...cors, 'Content-Type': 'application/json' },
      })
    }
    const supabaseUser = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    )
    const { data: { user }, error: authErr } = await supabaseUser.auth.getUser()
    if (authErr || !user?.email) {
      console.error('Auth error:', authErr?.message)
      return new Response(JSON.stringify({ message: 'Unauthorized' }), {
        status: 401,
        headers: { ...cors, 'Content-Type': 'application/json' },
      })
    }

    const RESEND = Deno.env.get('RESEND_API_KEY')!
    // Set SHOW_BILLING_UI=true in Supabase secrets when the paid/credit
    // experience is re-enabled; defaults to the free-access messaging.
    const paidMode = Deno.env.get('SHOW_BILLING_UI') === 'true'

    // Sanitize name — strip to plain text, no HTML allowed
    const rawName = typeof user.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name.trim()
      : typeof user.user_metadata?.name === 'string'
        ? user.user_metadata.name.trim()
        : ''
    const rawEmail = user.email.trim()
    const displayName = escape(rawName || rawEmail.split('@')[0] || 'there')

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width"><title>Welcome to ProblemPool</title></head>
<body style="margin:0;padding:0;background:#f8f9fb;font-family:Inter,-apple-system,sans-serif;">
  <div style="max-width:560px;margin:2rem auto;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #e2e4e9;">
    <div style="background:#0ea5e9;padding:2rem;text-align:center;">
      <div style="display:inline-flex;align-items:center;gap:0.5rem;color:#fff;">
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none"><rect width="32" height="32" rx="8" fill="rgba(255,255,255,0.2)"/><circle cx="16" cy="14" r="6" stroke="white" stroke-width="2.5"/><circle cx="16" cy="14" r="2" fill="white"/><path d="M16 20v5" stroke="white" stroke-width="2.5" stroke-linecap="round"/></svg>
        <span style="font-size:1.25rem;font-weight:800;letter-spacing:-0.02em;">ProblemPool</span>
      </div>
    </div>
    <div style="padding:2rem 2.5rem;">
      <h1 style="font-size:1.5rem;font-weight:800;color:#111827;margin:0 0 0.5rem;">Welcome, ${displayName}! 🎉</h1>
      ${paidMode ? `
      <p style="color:#6b7280;line-height:1.7;margin:0 0 1.5rem;">You've joined ProblemPool, the home for real-world problem statements and AI build plans. Your account comes loaded with <strong style="color:#0ea5e9;">100 free credits</strong> to get started.</p>
      <div style="background:#f8f9fb;border-radius:8px;padding:1.25rem;margin-bottom:1.5rem;">
        <h3 style="font-size:0.875rem;font-weight:700;color:#374151;margin:0 0 0.75rem;text-transform:uppercase;letter-spacing:0.05em;">What you can do with your credits</h3>
        <div style="display:flex;justify-content:space-between;align-items:center;padding:0.4rem 0;border-bottom:1px solid #e2e4e9;font-size:0.875rem;"><span style="color:#374151;">🔓 Unlock full problem details</span><span style="color:#0ea5e9;font-weight:600;">10 credits each</span></div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding:0.4rem 0;border-bottom:1px solid #e2e4e9;font-size:0.875rem;"><span style="color:#374151;">🤖 Get AI build plans</span><span style="color:#0ea5e9;font-weight:600;">15 credits each</span></div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding:0.4rem 0;font-size:0.875rem;"><span style="color:#374151;">📝 Submit approved problems</span><span style="color:#0ea5e9;font-weight:600;">Earn +5 credits</span></div>
      </div>` : `
      <p style="color:#6b7280;line-height:1.7;margin:0 0 1.5rem;">You've joined ProblemPool, the home for real-world problem statements and AI build plans. Every published problem and AI build plan is <strong style="color:#0ea5e9;">free to explore</strong> — no credits or card needed.</p>
      <div style="background:#f8f9fb;border-radius:8px;padding:1.25rem;margin-bottom:1.5rem;">
        <h3 style="font-size:0.875rem;font-weight:700;color:#374151;margin:0 0 0.75rem;text-transform:uppercase;letter-spacing:0.05em;">What you can do</h3>
        <div style="display:flex;justify-content:space-between;align-items:center;padding:0.4rem 0;border-bottom:1px solid #e2e4e9;font-size:0.875rem;"><span style="color:#374151;">🔍 Browse real problems across 9 domains</span><span style="color:#0ea5e9;font-weight:600;">Free</span></div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding:0.4rem 0;border-bottom:1px solid #e2e4e9;font-size:0.875rem;"><span style="color:#374151;">🤖 Generate AI build plans</span><span style="color:#0ea5e9;font-weight:600;">Free</span></div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding:0.4rem 0;font-size:0.875rem;"><span style="color:#374151;">📝 Submit your own problems</span><span style="color:#0ea5e9;font-weight:600;">Share with builders</span></div>
      </div>`}
      <a href="https://problempool.tech/problems" style="display:block;text-align:center;background:#0ea5e9;color:#fff;text-decoration:none;padding:0.875rem;border-radius:8px;font-weight:700;font-size:1rem;">Browse Problems →</a>
    </div>
    <div style="padding:1rem 2.5rem 1.5rem;border-top:1px solid #e2e4e9;text-align:center;">
      <p style="font-size:0.75rem;color:#9ca3af;margin:0;">© ${new Date().getFullYear()} ProblemPool · <a href="https://problempool.tech" style="color:#0ea5e9;text-decoration:none;">problempool.tech</a></p>
    </div>
  </div>
</body>
</html>`

  const resendResp = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: 'ProblemPool <noreply@mail.problempool.tech>',
      to: [rawEmail],
      subject: paidMode ? 'Welcome to ProblemPool — 100 free credits inside 🎉' : 'Welcome to ProblemPool 🎉',
      html,
    }),
  })

    if (!resendResp.ok) {
      console.error('Resend error:', resendResp.status, await resendResp.text().catch(() => ''))
      return new Response(JSON.stringify({ message: 'Failed to send welcome email' }), {
        status: 502,
        headers: { ...cors, 'Content-Type': 'application/json' },
      })
    }

    return new Response(JSON.stringify({ sent: true }), {
      headers: { ...cors, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error('send-welcome-email error:', err)
    return new Response(JSON.stringify({ message: 'Internal server error' }), {
      status: 500,
      headers: { ...cors, 'Content-Type': 'application/json' },
    })
  }
})
