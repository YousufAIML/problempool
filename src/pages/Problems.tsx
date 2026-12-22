import { useEffect, useState, useCallback, useLayoutEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, Filter, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { useToast } from '../lib/toast'
import ProblemCard from '../components/ProblemCard'
import SkeletonCard from '../components/SkeletonCard'
import type { Problem, Domain, Difficulty } from '../types'
import { CREDIT_COSTS } from '../types'
import { FREE_ACCESS_MODE } from '../config/features'
import { gsap, ensureGsap, prefersReducedMotion } from '../lib/animations'
import { fetchRelatableCounts } from '../lib/relatables'

export default function Problems() {
  const { user, credits, refreshCredits } = useAuth()
  const { toast } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()

  const [problems, setProblems] = useState<Problem[]>([])
  const [domains, setDomains] = useState<Domain[]>([])
  const [loading, setLoading] = useState(true)
  const [unlocking, setUnlocking] = useState<string | null>(null)
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768)
  const rootRef = useRef<HTMLDivElement>(null)
  const lastFilterKeyRef = useRef<string | null>(null)

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])

  const domainFilter = searchParams.get('domain') || ''
  const difficultyFilter = (searchParams.get('difficulty') || '') as Difficulty | ''
  const searchQ = searchParams.get('q') || ''

  /* ── GSAP: header + filter panel entrance ── */
  useLayoutEffect(() => {
    const scope = rootRef.current
    if (!scope || prefersReducedMotion()) return
    ensureGsap()
    const ctx = gsap.context(() => {
      gsap.from(scope.querySelectorAll<HTMLElement>('[data-problems-head]'), {
        opacity: 0,
        y: 18,
        duration: 0.5,
        ease: 'power3.out',
        stagger: 0.07,
        clearProps: 'opacity,transform',
      })
    }, scope)
    return () => ctx.revert()
  }, [])

  const fetchProblems = useCallback(async () => {
    setLoading(true)
    let query = supabase
      .from('problems')
      .select('*, domain:domains(*), problem_career_tracks(track)')
      .eq('is_approved', true)
      .order('created_at', { ascending: false })

    if (domainFilter) {
      const dom = domains.find(d => d.slug === domainFilter)
      if (dom) query = query.eq('domain_id', dom.id)
    }
    if (difficultyFilter) query = query.eq('difficulty', difficultyFilter)
    if (searchQ) query = query.ilike('title', `%${searchQ}%`)

    const { data } = await query

    if (!data) { setLoading(false); return }

    const counts = await fetchRelatableCounts(data.map((p: { id: string }) => p.id))

    // If user is logged in, check which problems they've unlocked (paid mode only)
    let unlockedIds = new Set<string>()
    if (user && !FREE_ACCESS_MODE) {
      const { data: unlocked } = await supabase
        .from('unlocked_problems')
        .select('problem_id')
        .eq('user_id', user.id)
      unlockedIds = new Set(unlocked?.map(u => u.problem_id) ?? [])
    }

    setProblems(data.map((p: Problem) => ({
      ...p,
      relatable_count: counts[p.id] ?? 0,
      is_unlocked: FREE_ACCESS_MODE ? true : unlockedIds.has(p.id),
    })))
    setLoading(false)
  }, [user, domainFilter, difficultyFilter, searchQ, domains])

  useEffect(() => {
    supabase.from('domains').select('*').order('name').then(({ data }) => { if (data) setDomains(data) })
  }, [])

  useEffect(() => {
    if (domains.length > 0 || !domainFilter) fetchProblems()
  }, [fetchProblems, domains.length, domainFilter])

  /* ── GSAP: stagger problem cards on first load + filter changes ── */
  useLayoutEffect(() => {
    const scope = rootRef.current
    if (!scope || loading || problems.length === 0 || prefersReducedMotion()) return
    const key = `${domainFilter}|${difficultyFilter}`
    if (lastFilterKeyRef.current === key) return
    lastFilterKeyRef.current = key
    ensureGsap()
    const cards = scope.querySelectorAll<HTMLElement>('[data-problem-card]')
    if (!cards.length) return
    const ctx = gsap.context(() => {
      gsap.from(cards, {
        opacity: 0,
        y: 22,
        duration: 0.45,
        ease: 'power2.out',
        stagger: 0.035,
        clearProps: 'opacity,transform',
      })
    }, scope)
    return () => ctx.revert()
  }, [loading, problems, domainFilter, difficultyFilter])

  const handleUnlock = async (problemId: string) => {
    if (FREE_ACCESS_MODE) return
    if (!user) return
    if (credits < CREDIT_COSTS.UNLOCK_PROBLEM) {
      toast('error', `Not enough credits. You need ${CREDIT_COSTS.UNLOCK_PROBLEM} credits.`)
      return
    }
    setUnlocking(problemId)
    try {
      // Deduct credits
      const { error: creditErr } = await supabase.rpc('deduct_credits', {
        p_user_id: user.id,
        p_amount: CREDIT_COSTS.UNLOCK_PROBLEM,
        p_reason: `Unlocked problem ${problemId}`,
      })
      if (creditErr) throw creditErr

      // Insert unlock record
      await supabase.from('unlocked_problems').insert({ user_id: user.id, problem_id: problemId })

      await refreshCredits()
      setProblems(prev => prev.map(p => p.id === problemId ? { ...p, is_unlocked: true } : p))
      toast('success', 'Problem unlocked! Full details are now visible.')
    } catch (err) {
      toast('error', err instanceof Error ? err.message : 'Failed to unlock problem')
    } finally {
      setUnlocking(null)
    }
  }

  const setFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams)
    if (value) params.set(key, value)
    else params.delete(key)
    setSearchParams(params)
  }

  const clearFilters = () => setSearchParams({})
  const hasFilters = domainFilter || difficultyFilter || searchQ

  return (
    <div ref={rootRef} className="page-enter" style={{ padding: 'clamp(1.75rem, 4vw, 3rem) 0' }}>
      <div className="container">
        {/* Header */}
        <div data-problems-head style={{ marginBottom: '1.75rem' }}>
          <span className="eyebrow" style={{ marginBottom: '0.65rem' }}>Explore &amp; Build</span>
          <h1 style={{
            fontSize: isMobile ? '1.85rem' : 'clamp(1.9rem, 3.4vw, 2.5rem)',
            fontWeight: 800,
            letterSpacing: '-0.03em',
            marginBottom: '0.35rem',
            lineHeight: 1.15,
          }}>
            Problem <span className="text-gradient">Library</span>
          </h1>
          <p style={{ fontSize: isMobile ? '0.85rem' : 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
            {loading ? 'Loading...' : `${problems.length} AI-validated problem${problems.length === 1 ? '' : 's'} — pick one and start building`}
          </p>
        </div>

        {/* Filters */}
        <div
          data-problems-head
          className="card"
          style={{
            display: 'flex', flexDirection: 'column', gap: '0.75rem',
            marginBottom: '1.25rem',
            padding: '0.9rem',
            borderRadius: '16px',
          }}
        >
          {/* Row 1: Search */}
          <div style={{ position: 'relative', width: '100%' }}>
            <Search size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-faint)', pointerEvents: 'none' }} />
            <input
              type="search" className="input" style={{ paddingLeft: '2.4rem', paddingRight: searchQ ? '2.4rem' : undefined, width: '100%', boxSizing: 'border-box' }}
              placeholder="Search problems…"
              value={searchQ}
              onChange={e => setFilter('q', e.target.value)}
            />
            {searchQ && (
              <button onClick={() => setFilter('q', '')} style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-faint)', display: 'flex' }} aria-label="Clear search">
                <X size={15} />
              </button>
            )}
          </div>
          {/* Row 2: Dropdowns + clear */}
          <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center', flexWrap: isMobile ? 'wrap' : 'nowrap' }}>
            <select className="input select" style={{ flex: 1, minWidth: isMobile ? 'calc(50% - 0.35rem)' : 0 }} value={domainFilter} onChange={e => setFilter('domain', e.target.value)}>
              <option value="">All Domains</option>
              {domains.map(d => <option key={d.id} value={d.slug}>{d.icon} {d.name}</option>)}
            </select>
            <select className="input select" style={{ flex: 1, minWidth: isMobile ? 'calc(50% - 0.35rem)' : 0 }} value={difficultyFilter} onChange={e => setFilter('difficulty', e.target.value)}>
              <option value="">All Difficulties</option>
              {(['Easy', 'Medium', 'Hard'] as Difficulty[]).map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            {hasFilters && (
              <button onClick={clearFilters} className="btn btn-ghost btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', whiteSpace: 'nowrap', flexShrink: 0 }}>
                <X size={13} /> Clear
              </button>
            )}
          </div>
        </div>

        {/* Active filter chips */}
        {hasFilters && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem', marginBottom: '1rem' }}>
            {domainFilter && <span className="badge badge-primary">{domainFilter} <button onClick={() => setFilter('domain', '')} style={{ marginLeft: '0.25rem', color: 'inherit', display: 'flex' }}><X size={10} /></button></span>}
            {difficultyFilter && <span className={`badge badge-${difficultyFilter.toLowerCase()}`}>{difficultyFilter} <button onClick={() => setFilter('difficulty', '')} style={{ marginLeft: '0.25rem', color: 'inherit', display: 'flex' }}><X size={10} /></button></span>}
            {searchQ && <span className="badge badge-neutral">"{searchQ}" <button onClick={() => setFilter('q', '')} style={{ marginLeft: '0.25rem', color: 'inherit', display: 'flex' }}><X size={10} /></button></span>}
          </div>
        )}

        {/* Grid */}
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(320px, 100%), 1fr))', gap: '1rem' }}>
            {Array.from({ length: 9 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : problems.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--color-text-muted)' }}>
            <div style={{
              width: 56, height: 56, borderRadius: 16,
              background: 'var(--gradient-electric-soft)',
              border: '1px solid rgba(34,211,238,0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 1rem',
            }}>
              <Filter size={26} style={{ color: 'var(--color-primary)' }} />
            </div>
            <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--color-text)' }}>No problems found</h3>
            <p style={{ fontSize: 'var(--text-sm)', marginBottom: '1rem' }}>Try adjusting your filters or {' '}
              <button onClick={clearFilters} style={{ color: 'var(--color-primary)', cursor: 'pointer', background: 'none', border: 'none', fontWeight: 600 }}>clear all filters</button>
            </p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fill, minmax(min(320px, 100%), 1fr))', gap: '1rem' }}>
            {problems.map(p => (
              <ProblemCard
                key={p.id}
                problem={p}
                onUnlock={FREE_ACCESS_MODE ? undefined : handleUnlock}
                unlocking={unlocking === p.id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
