import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Heart, Zap, ArrowLeft, User, Star, Lock, Cpu, Download } from 'lucide-react'
import { supabase, callEdgeFunction } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { useToast } from '../lib/toast'
import ProblemCard from '../components/ProblemCard'
import SkeletonCard from '../components/SkeletonCard'
import type { Problem } from '../types'
import { CREDIT_COSTS } from '../types'
import { FREE_ACCESS_MODE } from '../config/features'
import { markdownToHtml, PLAN_MARKDOWN_CSS, escapeHtml } from '../lib/markdown'
import { setSeo } from '../lib/seo'
import { gsap, useGsap } from '../lib/animations'

interface PublicProblem {
  id: string
  title: string
  description: string
  who_faces_it: string
  domain_id: string
  domain?: { id: string; name: string; icon: string; color: string; slug: string; description: string; created_at: string }
  difficulty: string
  feasibility: string
  ai_score: number
  submitted_by: string | null
  is_approved: boolean
  created_at: string
  relatables?: { count: number }[]
  submitter?: { full_name: string | null; avatar_url: string | null } | null
}

export default function ProblemDetail() {
  const { id } = useParams<{ id: string }>()
  const { user, credits, refreshCredits } = useAuth()
  const { toast } = useToast()

  const [problem, setProblem] = useState<PublicProblem | null>(null)
  const [related, setRelated] = useState<Problem[]>([])
  const [relatedLoaded, setRelatedLoaded] = useState(false)
  const [loading, setLoading] = useState(true)
  const rootRef = useRef<HTMLDivElement>(null)
  const [relatable, setRelatable] = useState(false)
  const [relatableCount, setRelatableCount] = useState(0)
  const [relatableLoading, setRelatableLoading] = useState(false)

  const [isUnlocked, setIsUnlocked] = useState(false)
  const [unlocking, setUnlocking] = useState(false)

  const [aiBuildVisible, setAiBuildVisible] = useState(false)
  const [aiBuildContent, setAiBuildContent] = useState('')
  const [aiBuildLoading, setAiBuildLoading] = useState(false)
  const [aiBuildUsed, setAiBuildUsed] = useState(false)
  const [buildContext, setBuildContext] = useState<'placement' | 'hackathon' | 'startup'>('placement')
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768)

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])

  useEffect(() => {
    if (!id) return
    const load = async () => {
      // Reset all stale state before loading new problem
      setLoading(true)
      setIsUnlocked(false)
      setAiBuildVisible(false)
      setAiBuildContent('')
      setAiBuildUsed(false)
      setRelatable(false)
      setRelatableCount(0)
      setProblem(null)
      setRelated([])
      setRelatedLoaded(false)

      // Fetch full problem content directly (readable by everyone, including logged-out visitors)
      const { data: p } = await supabase
  .from('problems')
  .select(`
    id, title, description, who_faces_it, domain_id, domain:domains(*),
    difficulty, feasibility, ai_score,
    submitted_by, is_approved, created_at,
    relatables(count)
  `)
  .eq('id', id)
  .eq('is_approved', true)
  .single()

if (!p) { setLoading(false); return }
setRelatableCount(p.relatables?.[0]?.count ?? 0)
let submitterName: string | null = null
if (p.submitted_by) {
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', p.submitted_by)
    .maybeSingle()
  submitterName = profile?.full_name ?? null
}

      if (user) {
        if (FREE_ACCESS_MODE) {
          const { data: rel } = await supabase
            .from('relatables')
            .select('id')
            .eq('user_id', user.id)
            .eq('problem_id', id)
            .maybeSingle()
          setRelatable(!!rel)
        } else {
          const [{ data: unlocked }, { data: rel }] = await Promise.all([
            supabase.from('unlocked_problems').select('problem_id').eq('user_id', user.id).eq('problem_id', id).maybeSingle(),
            supabase.from('relatables').select('id').eq('user_id', user.id).eq('problem_id', id).maybeSingle(),
          ])
          setIsUnlocked(!!unlocked)
          setRelatable(!!rel)

          const { data: tx } = await supabase
            .from('credit_transactions')
            .select('id')
            .eq('user_id', user.id)
            .eq('reason', `AI Build Panel: ${id}`)
            .maybeSingle()
          setAiBuildUsed(!!tx)
        }
      }

      setProblem({ ...p, submitter: { full_name: submitterName, avatar_url: null } } as unknown as PublicProblem)

      supabase
        .from('problems')
        .select('*, domain:domains(*), relatables(count)')
        .eq('domain_id', p.domain_id)
        .eq('is_approved', true)
        .neq('id', id)
        .limit(3)
        .then(({ data: rel }) => {
          if (rel) setRelated(rel as unknown as Problem[])
          setRelatedLoaded(true)
        })

      setLoading(false)
    }
    load()
  }, [id, user])

  useEffect(() => {
    if (!problem) return
    const clean = problem.description.replace(/\s+/g, ' ').trim()
    const desc = clean.length > 155 ? `${clean.slice(0, 152)}...` : clean
    setSeo({
      title: `${problem.title} — ProblemPool`,
      description: desc,
      path: `/problems/${problem.id}`,
    })
  }, [problem])

  /* ── GSAP: content, AI plan & related card reveals ── */
  useGsap((scope) => {
    const card = scope.querySelector<HTMLElement>('[data-detail-card]')
    if (!card) return
    gsap.from(card, {
      opacity: 0,
      y: 22,
      duration: 0.55,
      ease: 'power3.out',
      clearProps: 'opacity,transform',
    })
  }, [problem?.id], rootRef)

  useGsap((scope) => {
    const cards = scope.querySelectorAll<HTMLElement>('[data-problem-card]')
    if (!cards.length) return
    gsap.from(cards, {
      opacity: 0,
      y: 18,
      duration: 0.45,
      ease: 'power2.out',
      stagger: 0.06,
      clearProps: 'opacity,transform',
    })
  }, [related.length], rootRef)

  useGsap((scope) => {
    const plan = scope.querySelector<HTMLElement>('[data-ai-plan]')
    if (!plan) return
    gsap.fromTo(plan,
      { opacity: 0, y: 18, scale: 0.995 },
      { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'power3.out', clearProps: 'opacity,transform' })
  }, [aiBuildVisible], rootRef)

  const handleRelatable = async () => {
    if (!user || !problem) { toast('info', 'Sign in to mark problems as relatable'); return }
    setRelatableLoading(true)
    if (relatable) {
      await supabase.from('relatables').delete().eq('user_id', user.id).eq('problem_id', problem.id)
      setRelatable(false)
      setRelatableCount(c => c - 1)
    } else {
      await supabase.from('relatables').insert({ user_id: user.id, problem_id: problem.id })
      setRelatable(true)
      setRelatableCount(c => c + 1)
    }
    setRelatableLoading(false)
  }

  const handleUnlock = async () => {
    if (FREE_ACCESS_MODE || !user || !problem) return
    if (credits < CREDIT_COSTS.UNLOCK_PROBLEM) { toast('error', `Need ${CREDIT_COSTS.UNLOCK_PROBLEM} credits to unlock.`); return }
    setUnlocking(true)
    const { data, error } = await callEdgeFunction<{ success: boolean; already_unlocked?: boolean }>(
      'unlock-problem',
      { action: 'unlock', problem_id: problem.id }
    )
    if (error) {
      toast('error', error)
    } else if (data?.success) {
      await refreshCredits()
      setIsUnlocked(true)
      toast('success', 'Problem unlocked!')
    }
    setUnlocking(false)
  }

  const handleAIBuild = async (force = false) => {
    if (!user || !problem) return
    if (!FREE_ACCESS_MODE && !aiBuildUsed && credits < CREDIT_COSTS.AI_BUILD_PANEL) {
      toast('error', `Need ${CREDIT_COSTS.AI_BUILD_PANEL} credits for AI Build Panel.`)
      return
    }
    if (aiBuildVisible && !force) { setAiBuildVisible(false); return }

    setAiBuildLoading(true)
    const { data, error } = await callEdgeFunction<{ success: boolean; content: string; credits_deducted?: boolean }>(
      'unlock-problem',
      {
        action: 'ai_build',
        problem_id: problem.id,
        problem: { title: problem.title, description: problem.description, who_faces_it: problem.who_faces_it },
      }
    )
    if (error) {
      toast('error', error)
    } else if (data?.success) {
      if (data.credits_deducted) await refreshCredits()
      setAiBuildUsed(true)
      setAiBuildContent(data.content ?? '')
      setAiBuildVisible(true)
    }
    setAiBuildLoading(false)
  }

  const getPlanForContext = (content: string, context: string): string => {
    const markers: Record<string, string> = {
      placement: '---PLAN:PLACEMENT---',
      hackathon: '---PLAN:HACKATHON---',
      startup:   '---PLAN:STARTUP---',
    }
    const startMarker = markers[context]
    if (!startMarker) return content
    const start = content.indexOf(startMarker)
    // Missing section (e.g. truncated response) — return empty so the UI can
    // show a regenerate prompt instead of dumping all sections raw.
    if (start === -1) return ''

    const planStart = start + startMarker.length

    // Find the nearest section boundary after planStart (next marker or ---END---)
    const boundaries = ['---PLAN:PLACEMENT---', '---PLAN:HACKATHON---', '---PLAN:STARTUP---', '---END---']
    let end = content.length
    for (const marker of boundaries) {
      const idx = content.indexOf(marker, planStart)
      if (idx !== -1 && idx < end) end = idx
    }
    return content.slice(planStart, end).trim()
  }

  if (loading) return (
    <div className="page-enter container" style={{ padding: '3rem 0' }}>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <div className="skeleton" style={{ height: '2rem', width: '60%', marginBottom: '1rem' }} />
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton" style={{ height: '1.5rem', width: '5rem', borderRadius: '9999px' }} />)}
        </div>
        {Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton skeleton-text" style={{ marginBottom: '0.5rem' }} />)}
      </div>
    </div>
  )

  if (!problem) return (
    <div className="container" style={{ padding: '3rem 0', textAlign: 'center' }}>
      <h2>Problem not found</h2>
      <Link to="/problems" className="btn btn-primary" style={{ marginTop: '1rem' }}>Browse Problems</Link>
    </div>
  )

  const locked = !FREE_ACCESS_MODE && !isUnlocked && !!user
  const notLoggedIn = !FREE_ACCESS_MODE && !user
  const contentVisible = FREE_ACCESS_MODE || isUnlocked

  const sectionLabelStyle: CSSProperties = {
    display: 'flex', alignItems: 'center', gap: '0.45rem',
    fontSize: '0.7rem', fontWeight: 700, marginBottom: '0.6rem',
    color: 'var(--color-primary)', letterSpacing: '0.14em', textTransform: 'uppercase',
  }
  const sectionDot = (
    <span style={{
      width: 6, height: 6, borderRadius: '50%',
      background: 'var(--color-primary)', display: 'inline-block',
      boxShadow: '0 0 10px rgba(34,211,238,0.6)', flexShrink: 0,
    }} />
  )

  return (
    <div ref={rootRef} className="page-enter" style={{ padding: 'clamp(1.25rem, 4vw, 3rem) 0' }}>
      <div className="container" style={{ maxWidth: isMobile ? '100%' : 860, padding: isMobile ? '0 16px' : undefined }}>
        <Link to="/problems" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--color-text-muted)', textDecoration: 'none', fontSize: 'var(--text-sm)', marginBottom: '1.5rem' }}>
          <ArrowLeft size={15} /> Back to Problems
        </Link>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
          <div className="card" data-detail-card style={{ padding: 'clamp(1.25rem, 3vw, 2rem)', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: 'var(--gradient-electric)' }} />
            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem', marginBottom: '0.875rem' }}>
                {problem.domain && <span className="badge badge-primary">{problem.domain.icon} {problem.domain.name}</span>}
                <span className={`badge badge-${problem.difficulty.toLowerCase()}`}>{problem.difficulty}</span>
                <span className="badge badge-neutral"><Star size={10} /> {problem.ai_score}/100</span>
                <span className="badge badge-neutral">Feasibility: {problem.feasibility}</span>
              </div>
              <h1 style={{ fontSize: isMobile ? '1.5rem' : 'var(--text-xl)', fontWeight: 800, letterSpacing: '-0.025em', marginBottom: '0.5rem', lineHeight: 1.2 }}>{problem.title}</h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', flexWrap: 'wrap' }}>
                <User size={13} />
                <span>Submitted by {problem.submitter?.full_name ?? 'Anonymous'}</span>
                <span>·</span>
                <span>{new Date(problem.created_at).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              </div>
            </div>

            <div className="divider" />

            <div style={{ marginBottom: '1.25rem' }}>
              <h2 style={sectionLabelStyle}>{sectionDot} Who Faces This</h2>
              {contentVisible ? (
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text)', lineHeight: 1.75 }}>
                  {problem.who_faces_it}
                </p>
              ) : (
                <div style={{ height: '3rem', background: 'var(--color-surface-2)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Lock size={14} style={{ color: 'var(--color-text-faint)', marginRight: '0.4rem' }} />
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-faint)' }}>Unlock to reveal</span>
                </div>
              )}
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <h2 style={sectionLabelStyle}>{sectionDot} Problem Description</h2>
              {contentVisible ? (
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text)', lineHeight: 1.8 }}>
                  {problem.description}
                </p>
              ) : (
                <div style={{ height: '6rem', background: 'var(--color-surface-2)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Lock size={14} style={{ color: 'var(--color-text-faint)', marginRight: '0.4rem' }} />
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-faint)' }}>Unlock to reveal</span>
                </div>
              )}
            </div>

            {!FREE_ACCESS_MODE && (locked || notLoggedIn) && (
              <div style={{ padding: '1.25rem', background: 'rgba(34,211,238,0.06)', border: '1px solid rgba(34,211,238,0.2)', borderRadius: 'var(--radius-lg)', marginBottom: '1.5rem', textAlign: 'center' }}>
                <Lock size={24} style={{ color: 'var(--color-primary)', margin: '0 auto 0.5rem' }} />
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', marginBottom: '0.875rem' }}>
                  {notLoggedIn ? 'Sign in and unlock to see the full problem details.' : 'Unlock to see full description, who faces it, and get the AI build plan.'}
                </p>
                {notLoggedIn
                  ? <Link to="/auth" className="btn btn-primary">Sign in to unlock</Link>
                  : (
                    <button onClick={handleUnlock} disabled={unlocking} className="btn btn-primary">
                      {unlocking ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <Lock size={14} />}
                      Unlock for {CREDIT_COSTS.UNLOCK_PROBLEM} credits
                    </button>
                  )
                }
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button onClick={handleRelatable} disabled={relatableLoading} className={`btn ${relatable ? 'btn-primary' : 'btn-secondary'}`}>
                <Heart size={15} fill={relatable ? 'currentColor' : 'none'} />
                Relatable ({relatableCount})
              </button>

              {user && contentVisible && (
                <button onClick={() => handleAIBuild()} disabled={aiBuildLoading} className="btn btn-primary">
                  {aiBuildLoading ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <Cpu size={14} />}
                  {FREE_ACCESS_MODE
                    ? 'Generate AI Build Plan'
                    : aiBuildUsed ? 'View Build Plan' : `AI Build Plan — ${CREDIT_COSTS.AI_BUILD_PANEL} credits`}
                </button>
              )}
            </div>
          </div>

          {aiBuildVisible && aiBuildContent && (
            <div className="card" data-ai-plan style={{ padding: 'clamp(1.25rem, 3vw, 2rem)', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: 'var(--gradient-electric)' }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                <Cpu size={18} style={{ color: 'var(--color-primary)' }} />
                <h2 style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>AI Build Plan</h2>
                <span className="badge badge-primary" style={{ marginLeft: 'auto' }}>Powered by Groq AI</span>
                <button
                  onClick={() => {
                    const win = window.open('', '_blank')
                    if (!win) return
                    const planContent = getPlanForContext(aiBuildContent, buildContext)
                    const planHtml = markdownToHtml(planContent)
                    const title = escapeHtml(problem?.title ?? 'Build Plan')
                    const contextLabel = buildContext === 'placement' ? 'Portfolio' : buildContext.charAt(0).toUpperCase() + buildContext.slice(1)
                    const html = `<!DOCTYPE html><html><head><title>${title} — ${contextLabel} Build Plan — ProblemPool</title><style>
:root{--color-primary:#2563eb;--color-text:#111827;--color-text-muted:#6b7280;--color-border:#e5e7eb;--color-surface-2:#f3f4f6;--text-xs:0.78rem;--text-sm:0.9rem;--text-base:1rem}
body{font-family:system-ui,-apple-system,sans-serif;max-width:780px;margin:2rem auto;padding:0 1rem;color:#111;line-height:1.7}
.doc-title{font-size:1.4rem;font-weight:800;margin-bottom:0.25rem}
.doc-sub{color:#6b7280;margin-bottom:1.5rem;font-size:0.85rem}
${PLAN_MARKDOWN_CSS}
@media print{body{margin:1rem;max-width:none}.md-table-scroll{overflow:visible;border:none;border-radius:0}.md-table.md-table-wide{min-width:0}.md-table{font-size:10px}tr{break-inside:avoid}}
</style></head><body><h1 class="doc-title">${title}</h1><p class="doc-sub">${contextLabel} Build Plan · Generated by ProblemPool AI · problempool.tech</p><div class="ai-plan-md">${planHtml}</div><script>window.onload=()=>window.print()<\/script></body></html>`
                    win.document.write(html)
                    win.document.close()
                  }}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', borderRadius: 8, padding: '0.35rem 0.75rem', fontSize: 'var(--text-xs)', fontWeight: 600, cursor: 'pointer', color: 'var(--color-text)', marginLeft: isMobile ? 0 : '0.5rem', width: isMobile ? '100%' : undefined, justifyContent: isMobile ? 'center' : undefined, minHeight: 44 }}
                >
                  <Download size={13} /> Export PDF
                </button>
              </div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text)', lineHeight: 1.8 }}>
                <div style={{
                  display: 'flex',
                  gap: '8px',
                  marginBottom: '24px',
                  padding: '4px',
                  background: 'var(--color-bg-primary)',
                  borderRadius: '10px',
                  border: '1px solid var(--color-border)'
                }}>
                  {[
                    { key: 'placement', label: '🎯 Portfolio', desc: 'Impress recruiters' },
                    { key: 'hackathon', label: '⚡ Hackathon', desc: '24hr sprint' },
                    { key: 'startup',   label: '🚀 Startup',   desc: 'Launch & validate' },
                  ].map(({ key, label, desc }) => (
                    <button
                      key={key}
                      onClick={() => setBuildContext(key as typeof buildContext)}
                      style={{
                        flex: 1,
                        padding: isMobile ? '8px 4px' : '10px 8px',
                        borderRadius: '8px',
                        border: 'none',
                        cursor: 'pointer',
                        background: buildContext === key
                          ? 'var(--gradient-electric)'
                          : 'transparent',
                        color: buildContext === key
                          ? '#fff'
                          : 'var(--color-text-muted)',
                        fontWeight: buildContext === key ? 600 : 400,
                        fontSize: isMobile ? '0.75rem' : '0.85rem',
                        transition: 'all 0.2s',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '2px',
                        minHeight: 44,
                        justifyContent: 'center',
                      }}
                    >
                      <span style={{ whiteSpace: 'nowrap' }}>{label}</span>
                      {!isMobile && <span style={{ fontSize: '0.7rem', opacity: 0.8 }}>{desc}</span>}
                    </button>
                  ))}
                </div>

                {(() => {
                  const planText = getPlanForContext(aiBuildContent, buildContext)
                  if (!planText) {
                    return (
                      <div style={{ padding: '0.75rem', background: 'var(--color-surface-2)', borderRadius: 8, display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
                          This plan section wasn't generated completely.
                        </span>
                        <button
                          onClick={() => handleAIBuild(true)}
                          disabled={aiBuildLoading}
                          className="btn btn-primary"
                          style={{ padding: '0.4rem 0.85rem', fontSize: 'var(--text-xs)' }}
                        >
                          {aiBuildLoading ? 'Regenerating…' : 'Regenerate plan'}
                        </button>
                      </div>
                    )
                  }
                  return (
                    <>
                      <style>{PLAN_MARKDOWN_CSS}</style>
                      <div className="ai-plan-md" dangerouslySetInnerHTML={{ __html: markdownToHtml(planText) }} />
                    </>
                  )
                })()}
              </div>
            </div>
          )}

          {related.length > 0 && (
            <div>
              <span className="eyebrow" style={{ marginBottom: '0.85rem' }}>Keep Exploring</span>
              <h2 style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: '1rem' }}>Related Problems</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(280px, 100%), 1fr))', gap: '0.875rem' }}>
                {related.map(r => <ProblemCard key={r.id} problem={r} />)}
              </div>
            </div>
          )}
          {related.length === 0 && !relatedLoaded && !loading && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(280px, 100%), 1fr))', gap: '0.875rem' }}>
              {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
