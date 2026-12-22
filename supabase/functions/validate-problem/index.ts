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
    const groq = async (messages: { role: string; content: string }[], maxTokens = 800, temperature = 0.6) => {
      const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${GROQ}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'openai/gpt-oss-20b',  // developer plan accessible model
          messages,
          // gpt-oss is a reasoning model: reasoning tokens count against the
          // completion budget, so use max_completion_tokens + low effort to
          // leave room for the actual answer.
          max_completion_tokens: maxTokens,
          reasoning_effort: 'low',
          temperature
        }),
      })

      if (!r.ok) {
        const errBody = await r.json().catch(() => ({}))
        const errMsg = (errBody as { error?: { message?: string } }).error?.message ?? `Groq HTTP ${r.status}`
        console.error('Groq API error:', r.status, errMsg)
        throw new Error(`Groq API error: ${errMsg}`)
      }

      const d = await r.json()
      const choice = d.choices?.[0]
      const content = choice?.message?.content ?? ''
      if (!content) {
        console.error('Groq returned empty content:', JSON.stringify({
          finish_reason: choice?.finish_reason,
          message_keys: Object.keys(choice?.message ?? {}),
        }))
        throw new Error('Groq returned empty content')
      }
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
      const [reframeRaw, scoreRaw] = await Promise.all([
        groq([
          {
            role: 'user',
            content: `You are a careful editor for a library of real-world problem statements. You rewrite submissions for clarity while preserving every fact and the original intent. Respond ONLY with valid JSON, no markdown fences.

Review and reframe this problem submission so it is clear, specific, and easy to scan on a problem-detail page.

Return ONLY a JSON object with these exact keys:
- cleaned_title: a concise, specific title that keeps the original meaning (no clickbait)
- cleaned_description: the rewritten description in the format described below
- rejection_reason: a short reason string ONLY if the submission is spam, offensive, nonsensical/gibberish, or too vague to become a real problem statement; otherwise null
- quality_notes: one line of constructive feedback

How to write cleaned_description:
1. Use plain text only. Do NOT use markdown symbols such as #, **, *, backticks, or numbered headings.
2. Open with 1-2 short paragraphs (1-3 sentences each) explaining the problem, who is affected, the current gap or workaround, and why it matters.
3. If the submission lists concrete capabilities, features, requirements, or outcomes, organize ONLY those items into a section. Put one of these exact headings on its own line: Features, Requirements, Expected Outcome, Technical Feasibility, or Why It Matters (no colon, no markdown). Then list each item on its own line starting with "- ".
4. Bullets must be concise phrases or single sentences, start with a capital letter, and have no trailing period. Do not invent features, numbers, locations, or claims that are not in the submission.
5. Do NOT add a "Problem Description" or "Description" heading; the page already displays one.
6. Fix spelling and grammar, remove repetition and rambling, and keep the author's language. Keep the whole description under about 1600 characters.

Title: ${problem.title}
Who faces it: ${problem.who_faces_it}
Description: ${problem.description}
Difficulty: ${problem.difficulty ?? 'Not specified'}
Feasibility: ${problem.feasibility ?? 'Not specified'}`,
          },
        ], 2400, 0.5),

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
        }], 800, 0.5),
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

      let cleaned_title = problem.title
      let cleaned_description = problem.description
      let rejection_reason: string | null = null
      let quality_notes = ''
      try {
        const jsonMatch = reframeRaw.match(/\{[\s\S]*\}/)
        if (!jsonMatch) throw new Error('No JSON object in reframe response')
        const parsed = JSON.parse(jsonMatch[0])
        if (typeof parsed.cleaned_title === 'string' && parsed.cleaned_title.trim()) {
          cleaned_title = parsed.cleaned_title.trim()
        }
        if (typeof parsed.cleaned_description === 'string' && parsed.cleaned_description.trim()) {
          cleaned_description = parsed.cleaned_description.trim()
        }
        if (typeof parsed.rejection_reason === 'string' && parsed.rejection_reason.trim()) {
          rejection_reason = parsed.rejection_reason.trim()
        }
        if (typeof parsed.quality_notes === 'string') {
          quality_notes = parsed.quality_notes.trim()
        }
      } catch {
        // Fall back to the original text rather than losing the validation.
        console.error('Failed to parse Groq reframe JSON:', reframeRaw)
      }

      if (ai_score < 25 && !rejection_reason) {
        rejection_reason = `This submission scored ${ai_score}/100 — it needs to describe a specific real-world problem, who faces it, and why current solutions fall short.`
      }

      return new Response(
        JSON.stringify({
          success: true,
          ai_score,
          breakdown,
          cleaned_title,
          cleaned_description,
          rejection_reason,
          quality_notes,
          quality_feedback: reframeRaw,
        }),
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
