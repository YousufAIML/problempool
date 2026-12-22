import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'
import { checkRateLimit } from '../_shared/rate-limit.ts'

const UNLOCK_COST = 10
const AI_BUILD_COST = 15
const AI_BUILD_RATE_LIMIT = { limit: 10, windowSeconds: 3600 }

const GROQ_MODELS = [
  'openai/gpt-oss-20b',    // primary — 1000 T/s, developer plan accessible
  'openai/gpt-oss-120b',   // fallback — 500 T/s, higher quality
  'qwen/qwen3.8-27b',      // fallback — 450 T/s, preview tier
]

serve(async (req) => {
  const cors = corsHeaders(req)
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })

  const json = (data: unknown, status = 200, extraHeaders: Record<string, string> = {}) =>
    new Response(JSON.stringify(data), {
      status,
      headers: { ...cors, 'Content-Type': 'application/json', ...extraHeaders },
    })

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) return json({ message: 'Unauthorized' }, 401)

    const supabaseUser = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    )

    const { data: { user }, error: authErr } = await supabaseUser.auth.getUser()
    if (authErr || !user) {
      console.error('Auth error:', authErr?.message)
      return json({ message: 'Unauthorized' }, 401)
    }

    const user_id = user.id

    let body: Record<string, unknown>
    try {
      body = await req.json()
    } catch {
      return json({ message: 'Invalid JSON body' }, 400)
    }

    const { action, problem_id, problem } = body as {
      action?: string
      problem_id?: string
      problem?: { title?: string; description?: string; who_faces_it?: string }
    }

    if (!action || !problem_id || typeof problem_id !== 'string') {
      return json({ message: 'Missing action or problem_id' }, 400)
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // ── ACTION: unlock ────────────────────────────────────────────────────────
    if (action === 'unlock') {
      const { data: existing } = await supabase
        .from('unlocked_problems')
        .select('problem_id')
        .eq('user_id', user_id)
        .eq('problem_id', problem_id)
        .maybeSingle()

      if (existing) {
        console.log(`User ${user_id} already unlocked problem ${problem_id}`)
        return json({ success: true, already_unlocked: true })
      }

      const { data: problemExists } = await supabase
        .from('problems')
        .select('id')
        .eq('id', problem_id)
        .eq('is_approved', true)
        .maybeSingle()

      if (!problemExists) {
        return json({ message: 'Problem not found or not approved' }, 404)
      }

      const { error: rpcErr } = await supabase.rpc('unlock_problem_atomic', {
        p_user_id: user_id,
        p_problem_id: problem_id,
        p_cost: UNLOCK_COST,
      })

      if (rpcErr) {
        console.error('unlock_problem_atomic error:', rpcErr.message)
        const msg = rpcErr.message.toLowerCase().includes('insufficient')
          ? `Not enough credits. You need ${UNLOCK_COST} credits to unlock.`
          : 'Failed to unlock — please try again'
        return json({ message: msg }, 400)
      }

      console.log(`✅ User ${user_id} unlocked problem ${problem_id}`)
      return json({ success: true })
    }

    // ── ACTION: ai_build ──────────────────────────────────────────────────────
    if (action === 'ai_build') {
      // Free beta flag — defaults to ON. Set FREE_MODE=false in Supabase secrets
      // to re-enable credit gating + deduction in one line.
      const FREE_MODE = Deno.env.get('FREE_MODE') !== 'false'

      // 1. Gate check — must have unlocked the problem first (paid mode only)
      if (!FREE_MODE) {
        const { data: isUnlocked } = await supabase
          .from('unlocked_problems')
          .select('problem_id')
          .eq('user_id', user_id)
          .eq('problem_id', problem_id)
          .maybeSingle()

        if (!isUnlocked) {
          return json({ message: 'You must unlock this problem before generating a build plan.' }, 403)
        }
      }

      // 2. Idempotency check — has THIS user already paid for this problem? (paid mode only)
      let alreadyPurchased = false
      if (!FREE_MODE) {
        const { data: existingTx } = await supabase
          .from('credit_transactions')
          .select('id')
          .eq('user_id', user_id)
          .eq('reason', `AI Build Panel: ${problem_id}`)
          .maybeSingle()

        alreadyPurchased = !!existingTx

        // 3. If already purchased by THIS user — serve from cache (they paid before)
        //    This is the ONLY case where we serve free — same user, already paid
        if (alreadyPurchased) {
          const { data: cachedPlan } = await supabase
            .from('build_plan_cache')
            .select('generated_plan')
            .eq('problem_id', problem_id)
            .maybeSingle()

          if (cachedPlan?.generated_plan && isCompletePlan(cachedPlan.generated_plan)) {
            console.log(`✅ User ${user_id} already purchased — serving from cache`)
            return json({
              success: true,
              content: cachedPlan.generated_plan,
              credits_deducted: false,
              from_cache: true,
            })
          }
          // Cache missing or incomplete but user already paid — fall through to regenerate
          console.log(`⚠️ Cache miss/incomplete for already-purchased plan — regenerating`)
        }
      }

      // 3b. Free mode — serve cached plan immediately, no credits touched
      if (FREE_MODE) {
        const { data: cachedPlan } = await supabase
          .from('build_plan_cache')
          .select('generated_plan')
          .eq('problem_id', problem_id)
          .maybeSingle()

        if (cachedPlan?.generated_plan && isCompletePlan(cachedPlan.generated_plan)) {
          console.log(`✅ Free mode — serving cached plan for ${problem_id}`)
          return json({
            success: true,
            content: cachedPlan.generated_plan,
            credits_deducted: false,
            from_cache: true,
          })
        }
        if (cachedPlan?.generated_plan) {
          console.warn(`⚠️ Cached plan for ${problem_id} is incomplete — regenerating`)
        }
      }

      // 3c. Rate limit expensive generations (cache hits above are free)
      const rate = await checkRateLimit(
        supabase,
        user_id,
        'ai_build',
        AI_BUILD_RATE_LIMIT.limit,
        AI_BUILD_RATE_LIMIT.windowSeconds
      )
      if (!rate.allowed) {
        const retryAfter = Math.max(1, rate.retryAfterSeconds)
        return json(
          { message: `Too many AI build plan requests. Please try again in ${retryAfter} seconds.` },
          429,
          { 'Retry-After': String(retryAfter) }
        )
      }

      // 4. Deduct credits (paid mode only, first time purchase)
      let creditsDeducted = false
      if (!FREE_MODE && !alreadyPurchased) {
        const { error: deductErr } = await supabase.rpc('deduct_credits', {
          p_user_id: user_id,
          p_amount: AI_BUILD_COST,
          p_reason: `AI Build Panel: ${problem_id}`,
        })

        if (deductErr) {
          console.error('deduct_credits error:', deductErr.message)
          const msg = deductErr.message.toLowerCase().includes('insufficient')
            ? `Not enough credits. You need ${AI_BUILD_COST} credits for the AI Build Panel.`
            : 'Failed to deduct credits — please try again'
          return json({ message: msg }, 400)
        }
        creditsDeducted = true
      }

      // 5. Check cache AFTER credit deduction — saves Groq call if plan exists (paid mode)
      //    New user pays credits, but gets cached plan instantly (no Groq needed)
      if (!FREE_MODE) {
        const { data: cachedPlan } = await supabase
          .from('build_plan_cache')
          .select('generated_plan')
          .eq('problem_id', problem_id)
          .maybeSingle()

        if (cachedPlan?.generated_plan && isCompletePlan(cachedPlan.generated_plan)) {
          console.log(`✅ Serving cached plan to new user after credit deduction`)
          return json({
            success: true,
            content: cachedPlan.generated_plan,
            credits_deducted: creditsDeducted,
            from_cache: true,
          })
        }
      }

      // 6. Fetch career tracks for this problem
      const { data: trackData } = await supabase
        .from('problem_career_tracks')
        .select('track')
        .eq('problem_id', problem_id)

      const tracks = trackData
        ?.map((t: { track: string }) => t.track)
        .filter((t: string) => t !== 'project_based') || []
      const tracksString = tracks.join(', ') || 'general'
      console.log(`Career tracks for ${problem_id}: ${tracksString}`)

      // 7. Call Groq
      const GROQ_KEY = Deno.env.get('GROQ_API_KEY')
      if (!GROQ_KEY) {
        console.error('GROQ_API_KEY secret is not set in this Edge Function!')
        if (!FREE_MODE && creditsDeducted) await refundCredits(supabase, user_id, AI_BUILD_COST, problem_id)
        return json({ message: 'AI service not configured — credits refunded' }, 503)
      }
      console.log(`GROQ_API_KEY present, length=${GROQ_KEY.length}, trying ${GROQ_MODELS.length} models`)

      const prompt = buildAllPlans(problem, tracksString)
      let content = ''
      let usedModel = ''  // ── Bug #6 Fix: track which model actually succeeded
      let bestContent = ''
      let bestModel = ''
      const messages = [
        {
          role: 'system',
          content: 'You are a senior startup technical advisor. Follow all instructions exactly. Generate all three plans completely without truncating.',
        },
        { role: 'user', content: prompt },
      ]

      for (const model of GROQ_MODELS) {
        try {
          console.log(`Trying Groq model: ${model}`)
          // Reasoning models (gpt-oss) spend part of the completion budget on
          // hidden reasoning tokens, so use max_completion_tokens and low effort
          // to make sure all three plans fit in the response.
          const requestBody: Record<string, unknown> = {
            model,
            max_completion_tokens: 5000,
            temperature: 0.65,
            messages,
          }
          if (model.startsWith('openai/gpt-oss')) {
            requestBody.reasoning_effort = 'low'
          }

          let groqResp = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${GROQ_KEY}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestBody),
          })

          // Fallback for models that reject max_completion_tokens/reasoning_effort
          if (groqResp.status === 400) {
            const errText = await groqResp.text().catch(() => '')
            if (/max_completion_tokens|reasoning_effort|max_tokens/i.test(errText)) {
              console.warn(`Groq model ${model} rejected new params, retrying with max_tokens`)
              groqResp = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                method: 'POST',
                headers: {
                  Authorization: `Bearer ${GROQ_KEY}`,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  model,
                  max_tokens: 5000,
                  temperature: 0.65,
                  messages,
                }),
              })
            } else {
              console.warn(`Groq model ${model} failed (400):`, errText)
              continue
            }
          }

          if (!groqResp.ok) {
            const errBody = await groqResp.json().catch(() => ({}))
            console.warn(`Groq model ${model} failed (${groqResp.status}):`, JSON.stringify(errBody))
            continue
          }

          const groqData = await groqResp.json()
          const rawContent = groqData.choices?.[0]?.message?.content?.trim() ?? ''
          if (!rawContent) {
            console.warn(`Groq model ${model} returned empty content, trying next`)
            continue
          }

          if (rawContent.length > bestContent.length) {
            bestContent = rawContent
            bestModel = model
          }

          if (isCompletePlan(rawContent)) {
            content = rawContent
            usedModel = model
            console.log(`✅ Groq responded using model: ${model} (${rawContent.length} chars, complete)`)
            break
          }
          console.warn(`Groq model ${model} returned an incomplete/truncated plan (${rawContent.length} chars) — trying next`)
        } catch (fetchErr) {
          console.warn(`Groq fetch error for model ${model}:`, fetchErr)
        }
      }

      // Use longest response as a last resort if no model produced a complete plan
      if (!content && bestContent) {
        content = bestContent
        usedModel = bestModel
        console.warn(`⚠️ All models returned incomplete plans — serving longest (${bestModel}, ${bestContent.length} chars)`)
      }

      // 8. All models failed
      if (!content) {
        if (!FREE_MODE && creditsDeducted) await refundCredits(supabase, user_id, AI_BUILD_COST, problem_id)
        return json({ message: 'AI service unavailable — credits refunded. Please try again later.' }, 503)
      }

      // 9. Save to cache for future users (only complete plans — never poison cache)
      if (isCompletePlan(content)) {
        const { error: cacheErr } = await supabase
          .from('build_plan_cache')
          .upsert({
            problem_id,
            generated_plan: content,
            model_used: usedModel,  // ── Bug #6 Fix: actual model, not hardcoded string
            created_at: new Date().toISOString(),
          }, { onConflict: 'problem_id' })

        if (cacheErr) {
          console.error('Cache save error (non-fatal):', cacheErr.message)
        } else {
          console.log(`✅ Build plan cached for problem ${problem_id}`)
        }
      } else {
        console.warn(`⚠️ Not caching incomplete plan for ${problem_id}`)
      }

      // 10. Return
      return json({
        success: true,
        content,
        credits_deducted: creditsDeducted,
      })
    }

    return json({ message: `Unknown action: "${action}"` }, 400)

  } catch (err) {
    console.error('unlock-problem unhandled error:', err)
    return json({ message: 'Internal server error' }, 500)
  }
})

// ── Helpers ───────────────────────────────────────────────────────────────────

// A cached/generated response is only usable if all three plan sections exist
// in order and each one reaches its "Key Risks" section. Earlier gpt-oss
// responses were truncated before the Startup plan because max_tokens was too low.
function isCompletePlan(content: string): boolean {
  if (!content) return false
  const markers = ['---PLAN:PLACEMENT---', '---PLAN:HACKATHON---', '---PLAN:STARTUP---']
  const positions = markers.map((m) => content.indexOf(m))
  if (positions.some((p) => p === -1)) return false
  if (!(positions[0] < positions[1] && positions[1] < positions[2])) return false

  const sections = markers.map((marker, i) => {
    const start = positions[i] + marker.length
    const end = i + 1 < markers.length ? positions[i + 1] : content.indexOf('---END---', start) === -1 ? content.length : content.indexOf('---END---', start)
    return content.slice(start, end)
  })
  return sections.every((section) => {
    if (section.trim().length < 300) return false
    const riskIdx = section.search(/key\s+risks?/i)
    return riskIdx !== -1 && section.length - riskIdx >= 120
  })
}

async function refundCredits(
  supabase: ReturnType<typeof createClient>,
  user_id: string,
  amount: number,
  problem_id: string
): Promise<void> {
  const { error } = await supabase.rpc('add_credits', {
    p_user_id: user_id,
    p_amount: amount,
    p_reason: `Refund: AI Build Panel failed for ${problem_id}`,
  })
  if (error) console.error('Refund failed:', error.message)
  else console.log(`💰 Refunded ${amount} credits to ${user_id}`)
}

function buildAllPlans(
  problem?: { title?: string; description?: string; who_faces_it?: string },
  tracksString = 'general'
): string {
  return `You are a senior startup technical advisor helping builders create portfolio projects, hackathon entries, and startup MVPs. You understand global market constraints: low connectivity and intermittent internet in rural or underserved regions, local language and accessibility needs, and widely available payment providers such as Stripe, Paddle, or Lemon Squeezy. Recommend Render or Railway for Python deployments and Vercel for frontend.

Problem: ${problem?.title ?? 'Untitled'}
Who faces it: ${problem?.who_faces_it ?? 'Not specified'}
Description: ${problem?.description ?? 'Not specified'}
Career tracks: ${tracksString}

STRICT TECH STACK RULES based on career tracks:
- data_analysis → Python + Pandas + PostgreSQL + Streamlit. Never React or Node.js as primary stack.
- data_science → Python + Scikit-learn or TensorFlow + FastAPI + Streamlit or Gradio.
- data_engineering → Python + Prefect or Airflow + PostgreSQL + Metabase for dashboards.
- mern only (portfolio) → React + Vite + Tailwind + Node.js + Express + JWT + PostgreSQL with Prisma. Railway for backend + Vercel for frontend. No Supabase — the builder must write real backend code.
- mern only (hackathon/startup) → React + Vite + Tailwind + Supabase + Vercel.
- mern + data_analysis → React frontend + Python FastAPI backend + PostgreSQL + Supabase + Vercel.
- general → React + Vite + Tailwind + Supabase + Vercel.

DEPLOYMENT RULES:
- Python projects → Render or Railway (free tier, builder friendly)
- JavaScript projects → Vercel + Supabase
- Never recommend: Heroku, AWS, MongoDB
- For payment features, recommend widely available providers such as Stripe, Paddle, or Lemon Squeezy; mention regional options only if clearly relevant to the target users

Generate THREE complete build plans below. Do not truncate any plan.
Keep each plan focused and concise (about 350-450 words) so all three fit in one response. You MUST include all three sections in order with the exact marker lines (---PLAN:PLACEMENT---, ---PLAN:HACKATHON---, ---PLAN:STARTUP---) and finish with ---END---. Do not mention any specific country or regional market unless the problem itself is explicitly tied to one. Prefer bullet lists; if you use markdown tables, keep them to at most 4 columns.

---PLAN:PLACEMENT---
## Build Plan: Portfolio Project
Goal: Impress recruiters. Show real backend code, no BaaS shortcuts.

### Recommended Tech Stack
(Follow strict rules. For MERN: Express + JWT + Prisma, NOT Supabase.)

### 3 Solution Approaches
1. [Name]: [description]. Pro: [one sentence]. Con: [one sentence].
2. [Name]: [description]. Pro: [one sentence]. Con: [one sentence].
3. [Name]: [description]. Pro: [one sentence]. Con: [one sentence].

### MVP Timeline (4 Weeks)
Week 1: [specific to this problem]
Week 2: [specific to this problem]
Week 3: [specific to this problem]
Week 4: [specific to this problem]

### Key Risks
- [Risk 1 + mitigation]
- [Risk 2 + mitigation]

---PLAN:HACKATHON---
## Build Plan: Hackathon (24 Hours)
Goal: Ship fast. Use BaaS, pre-built components, move at maximum speed.

### Recommended Tech Stack
React + Vite + Supabase + Vercel. Speed over code depth regardless of tracks.

### 3 Solution Approaches
1. [Name]: [description]. Pro: [one sentence]. Con: [one sentence].
2. [Name]: [description]. Pro: [one sentence]. Con: [one sentence].
3. [Name]: [description]. Pro: [one sentence]. Con: [one sentence].

### Sprint Timeline (24 Hours)
Hour 0-4: [specific to this problem — setup, auth, DB schema]
Hour 4-12: [specific to this problem — core features]
Hour 12-20: [specific to this problem — UI polish + integration]
Hour 20-24: [specific to this problem — testing + deployment + demo prep]

### Key Risks
- [Risk 1 + mitigation]
- [Risk 2 + mitigation]

---PLAN:STARTUP---
## Build Plan: Startup MVP
Goal: Validate with real users and launch. Focus on monetization and market fit.

### Recommended Tech Stack
(Follow strict rules based on tracks. Add payments, analytics, scalability.)

### 3 Solution Approaches
1. [Name]: [description]. Pro: [one sentence]. Con: [one sentence].
2. [Name]: [description]. Pro: [one sentence]. Con: [one sentence].
3. [Name]: [description]. Pro: [one sentence]. Con: [one sentence].

### MVP Timeline (8 Weeks)
Week 1-2: [specific to this problem]
Week 3-4: [specific to this problem]
Week 5-6: [specific to this problem]
Week 7-8: [specific to this problem]

### Key Risks
- [Risk 1 + mitigation]
- [Risk 2 + mitigation]
- [Risk 3 + mitigation]

---END---

Be specific to the problem throughout. Never use generic advice.`
}