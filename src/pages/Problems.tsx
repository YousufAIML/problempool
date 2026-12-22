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
import { CAREER_TRACK_LABELS, CAREER_TRACK_OPTIONS } from '../config/careerTracks'
import { PUBLIC_PROBLEM_COLUMNS } from '../config/problemColumns'
import { gsap, ensureGsap, prefersReducedMotion } from '../lib/animations'
import { fetchRelatableCounts } from '../lib/relatables'
import { sanitizeSearchTerm } from '../lib/search'

const PAGE_SIZE = 24

export default function Problems() {
  const { user, credits, refreshCredits } = useAuth()
  const { toast } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()

  const [problems, setProblems] = useState<Problem[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [domains, setDomains] = useState<Domain[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [unlocking, setUnlocking] = useState<string | null>(null)
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768)
  const [searchInput, setSearchInput] = useState(searchParams.get('q') || '')
  const rootRef = useRef<HTMLDivElement>(null)
  const lastFilterKeyRef = useRef<string | null>(null)
  const requestIdRef = useRef(0)

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])

  const domainFilter = searchParams.get('domain') || ''
  const difficultyFilter = (searchParams.get('difficulty') || '') as Difficulty | ''
  const rawTrack = searchParams.get('track') || ''
  const trackFilter = CAREER_TRACK_OPTIONS.some(o => o.value === rawTrack) ? rawTrack : ''
  const searchQ = searchParams.get('q') || ''

  /* ── Debounced search: sync input -> URL (?q=) ── */
  useEffect(() => {
    setSearchInput(searchQ)
  }, [searchQ])

  useEffect(() => {
    const next = searchInput.trim()
    if (next === searchQ) return
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(searchParams)
      if (next) params.set('q', next)
      else params.delete('q')
      setSearchParams(params, { replace: true })
    }, 350)
    return () => window.clearTimeout(timer)
  }, [searchInput, searchQ, searchParams, setSearchParams])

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

  const fetchProblems = useCallback(async (pageIndex: number, append: boolean) => {
    const requestId = ++requestIdRef.current
    if (append) setLoadingMore(true)
    else {
      setLoading(true)
      setLoadingMore(false)
    }

    const from = pageIndex * PAGE_SIZE
    const to = from + PAGE_SIZE - 1
    const trackSelect = trackFilter
      ? 'problem_career_tracks!inner(track)'
      : 'problem_career_tracks(track)'

    let query = supabase
      .from('problems')
      .select(`${PUBLIC_PROBLEM_COLUMNS}, domain:domains(*), ${trackSelect}`, { count: 'exact' })
      .eq('is_approved', true)
      .order('created_at', { ascending: false })
      .range(from, to)

    if (domainFilter) {
      const dom = domains.find(d => d.slug === domainFilter)
      if (dom) query = query.eq('domain_id', dom.id)
    }
    if (difficultyFilter) query = query.eq('difficulty', difficultyFilter)
    if (trackFilter) query = query.eq('problem_career_tracks.track', trackFilter)
    if (searchQ) {
      const term = sanitizeSearchTerm(searchQ)
      if (term) {
        query = query.or(`title.ilike."*${term}*",description.ilike."*${term}*"`)
      }
    }

    const { data, count, error } = await query
    if (requestId !== requestIdRef.current) return

    if (error || !data) {
      if (!append) {
        setProblems([])
        setTotalCount(0)
      }
      setLoading(false)
      setLoadingMore(false)
      return
    }

    const counts = await fetchRelatableCounts(data.map((p: { id: string }) => p.id))
    if (requestId !== requestIdRef.current) return

    // If user is logged in, check which problems they've unlocked (paid mode only)
    let unlockedIds = new Set<string>()
    if (user && !FREE_ACCESS_MODE) {
      const { data: unlocked } = await supabase
        .from('unlocked_problems')
        .select('problem_id')
        .eq('user_id', user.id)
      unlockedIds = new Set(unlocked?.map(u => u.problem_id) ?? [])
      if (requestId !== requestIdRef.current) return
    }

    const mapped = (data as unknown as Problem[]).map(p => ({
      ...p,
      relatable_count: counts[p.id] ?? 0,
      is_unlocked: FREE_ACCESS_MODE ? true : unlockedIds.has(p.id),
    }))
    setProblems(prev => (append ? [...prev, ...mapped] : mapped))
    setTotalCount(count ?? mapped.length)
    setLoading(false)
    setLoadingMore(false)
  }, [user, domainFilter, difficultyFilter, searchQ, trackFilter, domains])

  useEffect(() => {
    supabase.from('domains').select('*').order('name').then(({ data }) => { if (data) setDomains(data) })
  }, [])

  useEffect(() => {
    if (domains.length > 0 || !domainFilter) fetchProblems(0, false)
  }, [fetchProblems, domains.length, domainFilter])

  /* ── GSAP: stagger problem cards on first load + filter changes ── */
  useLayoutEffect(() => {
    const scope = rootRef.current
    if (!scope || loading || problems.length === 0 || prefersReducedMotion()) return
    const key = `${domainFilter}|${difficultyFilter}|${trackFilter}|${searchQ}`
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
        stagger: { amount: 0.35 },
        clearProps: 'opacity,transform',
      })
    }, scope)
    return () => ctx.revert()
  }, [loading, problems, domainFilter, difficultyFilter, trackFilter, searchQ])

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
      toast('success', 'Problem unlocked. Full details are now visible.')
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

  const clearSearch = () => {
    setSearchInput('')
    const params = new URLSearchParams(searchParams)
    params.delete('q')
    setSearchParams(params, { replace: true })
  }

  const clearFilters = () => {
    setSearchInput('')
    setSearchParams({})
  }

  const loadMore = () => {
    if (loadingMore || problems.length >= totalCount) return
    fetchProblems(Math.floor(problems.length / PAGE_SIZE), true)
  }

  const hasFilters = Boolean(domainFilter || difficultyFilter || trackFilter || searchQ)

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
            {loading
              ? 'Loading...'
              : `${totalCount} AI-validated problem${totalCount === 1 ? '' : 's'}${hasFilters ? ' match your filters' : ' — pick one and start building'}`}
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
              type="search" className="input" style={{ paddingLeft: '2.4rem', paddingRight: searchInput ? '2.4rem' : undefined, width: '100%', boxSizing: 'border-box' }}
              placeholder="Search titles and descriptions…"
              aria-label="Search problems by title or description"
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
            />
            {searchInput && (
              <button onClick={clearSearch} style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-faint)', display: 'flex' }} aria-label="Clear search">
                <X size={15} />
              </button>
            )}
          </div>
          {/* Row 2: Dropdowns + clear */}
          <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <select className="input select" style={{ flex: 1, minWidth: isMobile ? 'calc(50% - 0.35rem)' : 140 }} value={domainFilter} onChange={e => setFilter('domain', e.target.value)} aria-label="Filter by domain">
              <option value="">All Domains</option>
              {domains.map(d => <option key={d.id} value={d.slug}>{d.icon} {d.name}</option>)}
            </select>
            <select className="input select" style={{ flex: 1, minWidth: isMobile ? 'calc(50% - 0.35rem)' : 140 }} value={difficultyFilter} onChange={e => setFilter('difficulty', e.target.value)} aria-label="Filter by difficulty">
              <option value="">All Difficulties</option>
              {(['Easy', 'Medium', 'Hard'] as Difficulty[]).map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <select className="input select" style={{ flex: 1, minWidth: isMobile ? 'calc(50% - 0.35rem)' : 140 }} value={trackFilter} onChange={e => setFilter('track', e.target.value)} aria-label="Filter by career track">
              <option value="">All Career Tracks</option>
              {CAREER_TRACK_OPTIONS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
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
            {domainFilter && <span className="badge badge-primary">{domainFilter} <button onClick={() => setFilter('domain', '')} style={{ marginLeft: '0.25rem', color: 'inherit', display: 'flex' }} aria-label="Clear domain filter"><X size={10} /></button></span>}
            {difficultyFilter && <span className={`badge badge-${difficultyFilter.toLowerCase()}`}>{difficultyFilter} <button onClick={() => setFilter('difficulty', '')} style={{ marginLeft: '0.25rem', color: 'inherit', display: 'flex' }} aria-label="Clear difficulty filter"><X size={10} /></button></span>}
            {trackFilter && <span className="badge badge-neutral">{CAREER_TRACK_LABELS[trackFilter] ?? trackFilter} <button onClick={() => setFilter('track', '')} style={{ marginLeft: '0.25rem', color: 'inherit', display: 'flex' }} aria-label="Clear career track filter"><X size={10} /></button></span>}
            {searchQ && <span className="badge badge-neutral">"{searchQ}" <button onClick={clearSearch} style={{ marginLeft: '0.25rem', color: 'inherit', display: 'flex' }} aria-label="Clear search"><X size={10} /></button></span>}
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
          <>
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
            <div style={{ marginTop: '1.75rem', textAlign: 'center' }}>
              <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-xs)', marginBottom: problems.length < totalCount ? '0.65rem' : 0 }}>
                Showing {problems.length} of {totalCount} problem{totalCount === 1 ? '' : 's'}
              </p>
              {problems.length < totalCount && (
                <button onClick={loadMore} disabled={loadingMore} className="btn btn-secondary">
                  {loadingMore ? <><span className="spinner" style={{ width: 14, height: 14 }} /> Loading…</> : 'Load more problems'}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
