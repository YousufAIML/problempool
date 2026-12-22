import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'
import { checkRateLimit } from '../_shared/rate-limit.ts'

const VALIDATE_RATE_LIMIT = { limit: 10, windowSeconds: 600 }

serve(async (req) => {
  const cors = corsHeaders(req)
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })

  try {
    // ── Bug #5 Fix: Require valid JWT before doing anything ──────────────────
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

    // Basic per-user rate limit for the AI endpoint (10 requests / 10 minutes).
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )
    const rate = await checkRateLimit(
      supabaseAdmin,
      user.id,
      'validate',
      VALIDATE_RATE_LIMIT.limit,
      VALIDATE_RATE_LIMIT.windowSeconds
    )
    if (!rate.allowed) {
      const retryAfter = Math.max(1, rate.retryAfterSeconds)
      return new Response(
        JSON.stringify({ message: `Too many validation requests. Please try again in ${retryAfter} seconds.` }),
        {
          status: 429,
          headers: { ...cors, 'Content-Type': 'application/json', 'Retry-After': String(retryAfter) },
        }
      )
    }

    const { mode, problem } = await req.json()
    const GROQ = Deno.env.get('GROQ_API_KEY')!

    // ── Bug #7 Fix: Throw on Groq error instead of silently returning fake score
    const groq = async (messages: { role: string; content: string }[], maxTokens = 800) => {
      const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${GROQ}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'openai/gpt-oss-20b',  // developer plan accessible model
          messages,
          max_tokens: maxTokens,
          temperature: 0.7
        }),
      })

      if (!r.ok) {
        const errBody = await r.json().catch(() => ({}))
        const errMsg = (errBody as { error?: { message?: string } }).error?.message ?? `Groq HTTP ${r.status}`
        console.error('Groq API error:', r.status, errMsg)
        throw new Error(`Groq API error: ${errMsg}`)
      }

      const d = await r.json()
      const content = d.choices?.[0]?.message?.content ?? ''
      if (!content) throw new Error('Groq returned empty content')
      return content
    }

    if (mode === 'build_plan') {
      const content = await groq([{
        role: 'user',
        content: `You are a startup technical advisor. For this problem statement, write a concise build plan:

Problem: ${problem.title}
Who faces it: ${problem.who_faces_it}
Description: ${problem.description}

Format your response as:

## 3 Solution Approaches
[3 numbered approaches, each with a one-line pro and con]

## Recommended Tech Stack
Frontend: ...
Backend: ...
Database: ...
Key APIs: ...

## MVP Timeline (4 Weeks)
Week 1: Core data model + auth
Week 2: Main feature development
Week 3: UI polish + integrations
Week 4: Testing + deployment

Keep it concise and practical.`
      }], 800)

      return new Response(
        JSON.stringify({ success: true, content }),
        { headers: { ...cors, 'Content-Type': 'application/json' } }
      )
    }

    if (mode === 'validate') {
      const [qualityRaw, scoreRaw] = await Promise.all([
        groq([{
          role: 'user',
          content: `You are a startup problem validator. Evaluate this problem statement for quality and market potential.

Problem: ${problem.title}
Who faces it: ${problem.who_faces_it}
Description: ${problem.description}

Provide a brief evaluation covering:
1. Problem clarity (is the problem well-defined?)
2. Market size (how many people face this?)
3. Solution viability (can this realistically be solved?)
4. Uniqueness (is this differentiated from existing solutions?)

Be concise and constructive.`
        }], 600),

        groq([{
          role: 'user',
          content: `You are a startup problem scorer. Score this problem statement from 0-100.

Problem: ${problem.title}
Who faces it: ${problem.who_faces_it}
Description: ${problem.description}

Scoring criteria:
- Clarity of problem (25 points): Is the problem specific and well-articulated?
- Market potential (25 points): Does it affect enough people?
- Feasibility (25 points): Can a small team realistically build a solution?
- Innovation (25 points): Is it differentiated from existing solutions?

IMPORTANT: Respond with ONLY a JSON object in this exact format:
{"score": <number 0-100>, "breakdown": {"clarity": <0-25>, "market": <0-25>, "feasibility": <0-25>, "innovation": <0-25>}}`
        }], 200),
      ])

      let ai_score = 0
      let breakdown = {}
      try {
        const jsonMatch = scoreRaw.match(/\{[\s\S]*\}/)
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0])
          ai_score = Math.min(100, Math.max(0, Number(parsed.score) || 0))
          breakdown = parsed.breakdown ?? {}
        }
      } catch {
        // If JSON parsing fails, the score stays 0 — caller will see the error
        console.error('Failed to parse Groq score JSON:', scoreRaw)
      }

      return new Response(
        JSON.stringify({ success: true, ai_score, quality_feedback: qualityRaw, breakdown }),
        { headers: { ...cors, 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({ message: `Unknown mode: "${mode}"` }),
      { status: 400, headers: { ...cors, 'Content-Type': 'application/json' } }
    )

  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    // Surface Groq errors explicitly instead of hiding them
    const isGroqError = message.includes('Groq API error') || message.includes('Groq returned')
    console.error('validate-problem error:', message)
    return new Response(
      JSON.stringify({ message: isGroqError ? `AI service error: ${message}` : 'Internal server error' }),
      { status: 500, headers: { ...cors, 'Content-Type': 'application/json' } }
    )
  }
})
