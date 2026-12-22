import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

// Triggered either by a scheduler using the CRON_SECRET header or by a signed-in
// admin from the Admin panel (verified JWT + admin email).
serve(async (req) => {
  const cors = corsHeaders(req)
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...cors, 'Content-Type': 'application/json' },
    })

  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json({ message: 'Method not allowed' }, 405)

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

  // Path 1: cron/scheduler with the shared secret.
  const cronSecret = Deno.env.get('CRON_SECRET')
  const incomingSecret = req.headers.get('x-cron-secret')
  const cronAuthorized = Boolean(cronSecret && incomingSecret && incomingSecret === cronSecret)

  // Path 2: admin user from the Admin panel button (browser JWT).
  if (!cronAuthorized) {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader?.startsWith('Bearer ')) {
      return json({ message: 'Unauthorized' }, 401)
    }

    const supabaseUser = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    })
    const { data: { user }, error: authErr } = await supabaseUser.auth.getUser()
    if (authErr || !user?.email) {
      console.error('Digest auth error:', authErr?.message)
      return json({ message: 'Unauthorized' }, 401)
    }

    const adminEmails = (
      Deno.env.get('ADMIN_EMAILS') ??
      Deno.env.get('ADMIN_EMAIL') ??
      'mohammedyousuf8505@gmail.com'
    )
      .split(',')
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean)

    if (!adminEmails.includes(user.email.toLowerCase())) {
      return json({ message: 'Forbidden' }, 403)
    }
  }

  const RESEND = Deno.env.get('RESEND_API_KEY')
  if (!RESEND) {
    return json({ message: 'Email service is not configured' }, 500)
  }

  const supabase = createClient(supabaseUrl, serviceKey)

  const { data: users } = await supabase
    .from('user_credits')
    .select('user_id')
    .eq('digest_opt_in', true)

  if (!users?.length) {
    return json({ sent: 0 })
  }

  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
  const { data: problems } = await supabase
    .from('problems')
    .select('id, title, difficulty, ai_score, created_at, domain:domains(name, icon)')
    .eq('is_approved', true)
    .gte('created_at', weekAgo)
    .order('ai_score', { ascending: false })
    .limit(5)

  if (!problems?.length) {
    return json({ sent: 0, reason: 'No new problems' })
  }

  const userIds = users.map((u) => u.user_id)
  const emailList: string[] = []
  for (const uid of userIds) {
    const { data: { user } } = await supabase.auth.admin.getUserById(uid)
    if (user?.email) emailList.push(user.email)
  }

  // HTML-escape problem titles before injecting into email
  const escape = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

  const problemsHtml = problems.map((p: {
    title: string; domain?: { icon: string; name: string };
    difficulty: string; ai_score: number; id: string
  }) => `
    <div style="padding:1rem;border:1px solid #e2e4e9;border-radius:8px;margin-bottom:0.75rem;">
      <div style="display:flex;gap:0.5rem;align-items:center;margin-bottom:0.375rem;">
        <span style="background:rgba(14,165,233,0.1);color:#0ea5e9;padding:0.15rem 0.5rem;border-radius:9999px;font-size:0.75rem;font-weight:600;">
          ${escape(p.domain?.icon ?? '')} ${escape(p.domain?.name ?? 'General')}
        </span>
        <span style="font-size:0.75rem;color:#6b7280;">AI Score: ${p.ai_score}/100</span>
      </div>
      <h3 style="font-size:0.9375rem;font-weight:700;color:#111827;margin:0 0 0.375rem;">${escape(p.title)}</h3>
      <a href="https://problempool.tech/problems/${escape(p.id)}" style="font-size:0.8125rem;color:#0ea5e9;text-decoration:none;font-weight:600;">View Problem →</a>
    </div>`).join('')

  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"></head><body style="margin:0;padding:0;background:#f8f9fb;font-family:Inter,-apple-system,sans-serif;"><div style="max-width:560px;margin:2rem auto;background:#fff;border-radius:12px;border:1px solid #e2e4e9;overflow:hidden;"><div style="background:#0ea5e9;padding:1.5rem;text-align:center;color:#fff;"><strong style="font-size:1.1rem;">📬 Your Weekly Problem Digest</strong></div><div style="padding:1.5rem 2rem;"><p style="color:#6b7280;margin:0 0 1.25rem;font-size:0.9375rem;line-height:1.7;">Here are the top new problems added to ProblemPool this week:</p>${problemsHtml}<a href="https://problempool.tech/problems" style="display:block;text-align:center;background:#0ea5e9;color:#fff;text-decoration:none;padding:0.875rem;border-radius:8px;font-weight:700;margin-top:0.5rem;">Browse All Problems →</a></div><div style="padding:1rem 2rem;border-top:1px solid #e2e4e9;text-align:center;font-size:0.75rem;color:#9ca3af;">You're receiving this because you opted in to weekly digests. <a href="https://problempool.tech/profile" style="color:#0ea5e9;">Unsubscribe</a></div></div></body></html>`

  let sent = 0
  for (const email of emailList) {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'ProblemPool <noreply@mail.problempool.tech>',
        to: [email],
        subject: `🔥 ${problems.length} new problems this week on ProblemPool`,
        html,
      }),
    })
    if (resp.ok) sent++
    else console.error('Digest send failed:', resp.status, await resp.text().catch(() => ''))
    await new Promise((r) => setTimeout(r, 100))
  }

  return json({ sent })
})
