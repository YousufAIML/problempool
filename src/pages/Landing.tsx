/* ─── Landing.tsx — ProblemPool ────────────────────────────────
   Full scrollytelling redesign. Inter font only. GSAP + ScrollTrigger.
   Do NOT touch auth, Supabase, routing, or other pages.
──────────────────────────────────────────────────────────────── */

import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { CREDIT_PACKS } from '../types'
import type { Domain } from '../types'

/* ── Ticker fallback problems ─────────────────────────────────── */
const TICKER_FALLBACK = [
  { id: '1', title: "Small-town women-run home businesses can't get reliable last-mile delivery", difficulty: 'Medium', domain: { icon: '📦' } },
  { id: '2', title: 'Women in their 30s managing PCOD have no personalised tracker', difficulty: 'Medium', domain: { icon: '🏥' } },
  { id: '3', title: 'Rural students lack access to mentorship for competitive exams', difficulty: 'High', domain: { icon: '📚' } },
  { id: '4', title: "Local kirana stores can't manage digital inventory affordably", difficulty: 'Medium', domain: { icon: '🛍️' } },
  { id: '5', title: "First-gen college students don't know how to apply for scholarships", difficulty: 'High', domain: { icon: '📚' } },
  { id: '6', title: 'No unified platform for college fest registrations across India', difficulty: 'Low', domain: { icon: '🤝' } },
]

/* ── Domain static fallback ──────────────────────────────────── */
const DOMAIN_FALLBACK = [
  { slug: 'agritech',     name: 'AgriTech',     icon: '🌾', problem_count: 11 },
  { slug: 'cleantech',    name: 'CleanTech',    icon: '⚡', problem_count: 11 },
  { slug: 'edtech',       name: 'EdTech',       icon: '📚', problem_count: 12 },
  { slug: 'fintech',      name: 'FinTech',      icon: '💰', problem_count: 12 },
  { slug: 'govtech',      name: 'GovTech',      icon: '🏛️', problem_count: 13 },
  { slug: 'healthtech',   name: 'HealthTech',   icon: '🏥', problem_count: 12 },
  { slug: 'logistics',    name: 'Logistics',    icon: '📦', problem_count: 11 },
  { slug: 'retailtech',   name: 'RetailTech',   icon: '🛍️', problem_count: 11 },
  { slug: 'socialimpact', name: 'SocialImpact', icon: '🤝', problem_count: 11 },
]

const PACK_ICONS: Record<string, string> = { basic: '⚡', standard: '🚀', pro: '💎' }

const TYPEWRITER_PHRASES = [
  'What should I build?',
  'Which problem is worth solving?',
  'How do I stand out?',
]

const PROOF_COLORS   = ['#0ea5e9', '#f5c842', '#10b981', '#f97316', '#8b5cf6']
const PROOF_INITIALS = ['A', 'P', 'R', 'S', 'V']

const FONT = 'Inter, -apple-system, sans-serif'

/* ── Difficulty badge ─────────────────────────────────────────── */
function DiffBadge({ diff }: { diff: string }) {
  const map: Record<string, { bg: string; color: string }> = {
    High:   { bg: 'rgba(220,38,38,0.12)',  color: '#f85149' },
    Medium: { bg: 'rgba(217,119,6,0.12)',  color: '#d29922' },
    Low:    { bg: 'rgba(22,163,74,0.12)',  color: '#3fb950' },
  }
  const s = map[diff] ?? map['Medium']
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      padding: '0.15rem 0.45rem', borderRadius: 9999,
      fontSize: '0.63rem', fontWeight: 700,
      background: s.bg, color: s.color,
      letterSpacing: '0.04em', fontFamily: FONT,
    }}>{diff}</span>
  )
}

/* ═══════════════════════════════════════════════════════════════
   LANDING
═══════════════════════════════════════════════════════════════ */
export default function Landing() {
  const navigate = useNavigate()

  /* state */
  const [domains,        setDomains]        = useState(DOMAIN_FALLBACK)
  const [ticker,         setTicker]         = useState(TICKER_FALLBACK)
  const [typeText,       setTypeText]       = useState('')
  const [typePhase,      setTypePhase]      = useState(0)
  const [mobileOpen,     setMobileOpen]     = useState(false)

  /* refs — hero */
  const heroWrapRef    = useRef<HTMLDivElement>(null)
  const phase1Ref      = useRef<HTMLDivElement>(null)
  const phase2Ref      = useRef<HTMLDivElement>(null)
  const phase3Ref      = useRef<HTMLDivElement>(null)
  const card1Ref       = useRef<HTMLDivElement>(null)
  const card2Ref       = useRef<HTMLDivElement>(null)
  const card3Ref       = useRef<HTMLDivElement>(null)
  const vertTextRef    = useRef<HTMLDivElement>(null)
  const counterRef     = useRef<HTMLDivElement>(null)

  /* refs — sections */
  const domainsRef     = useRef<HTMLElement>(null)
  const domainCardsRef = useRef<HTMLDivElement[]>([])
  const stepsRef       = useRef<HTMLDivElement[]>([])
  const pricingRef     = useRef<HTMLDivElement[]>([])

  /* ── Supabase ─────────────────────────────────────────────── */
  useEffect(() => {
    supabase
      .from('domains')
      .select('*, problems(count)')
      .order('name')
      .then(({ data }) => {
        if (data && data.length > 0) {
          setDomains(
            data.map((d: Domain & { problems: { count: number }[] }) => ({
              slug:          d.slug,
              name:          d.name,
              icon:          d.icon,
              problem_count: d.problems?.[0]?.count ?? 0,
            }))
          )
        }
      })

    supabase
      .from('problems')
      .select('id, title, difficulty, domain:domains(name, icon)')
      .eq('is_approved', true)
      .order('created_at', { ascending: false })
      .limit(20)
      .then(({ data }) => { if (data && data.length > 0) setTicker(data as unknown as typeof TICKER_FALLBACK) })
  }, [])

  /* ── Typewriter ───────────────────────────────────────────── */
  useEffect(() => {
    let frame: ReturnType<typeof setTimeout>
    let idx = 0
    let deleting = false
    const phrase = TYPEWRITER_PHRASES[typePhase]

    const tick = () => {
      if (!deleting) {
        idx++
        setTypeText(phrase.slice(0, idx))
        if (idx >= phrase.length) { deleting = true; frame = setTimeout(tick, 1800); return }
      } else {
        idx--
        setTypeText(phrase.slice(0, idx))
        if (idx === 0) { deleting = false; setTypePhase(p => (p + 1) % TYPEWRITER_PHRASES.length); return }
      }
      frame = setTimeout(tick, deleting ? 35 : 60)
    }
    frame = setTimeout(tick, 150)
    return () => clearTimeout(frame)
  }, [typePhase])

  /* ── GSAP ScrollTrigger ───────────────────────────────────── */
  useEffect(() => {
    let cleanup: (() => void) | null = null

    import('gsap').then(({ gsap }) => {
      import('gsap/ScrollTrigger').then(({ ScrollTrigger }) => {
        gsap.registerPlugin(ScrollTrigger)

        /* Hero scrollytelling timeline */
        if (heroWrapRef.current && phase1Ref.current && phase2Ref.current && phase3Ref.current) {
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: heroWrapRef.current,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.7,
            },
          })

          /* Phase 1 → fade out */
          tl.to(phase1Ref.current, { opacity: 0, y: -32, duration: 1 }, 0)

          /* Phase 2 → fade in */
          tl.fromTo(phase2Ref.current,  { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1 }, 0.9)
          if (card1Ref.current)   tl.fromTo(card1Ref.current,   { opacity: 0, y: 55 }, { opacity: 1, y: 0, duration: 0.8 }, 1.05)
          if (card2Ref.current)   tl.fromTo(card2Ref.current,   { opacity: 0, y: 55 }, { opacity: 1, y: 0, duration: 0.8 }, 1.20)
          if (card3Ref.current)   tl.fromTo(card3Ref.current,   { opacity: 0, y: 55 }, { opacity: 1, y: 0, duration: 0.8 }, 1.35)
          if (vertTextRef.current) tl.fromTo(vertTextRef.current, { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.7 }, 1.2)
          if (counterRef.current)  tl.fromTo(counterRef.current,  { opacity: 0, x: 20  }, { opacity: 1, x: 0, duration: 0.7 }, 1.2)

          /* Phase 2 → fade out */
          tl.to(phase2Ref.current, { opacity: 0, y: -32, duration: 1 }, 2.3)

          /* Phase 3 → fade in, stays */
          tl.fromTo(phase3Ref.current, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1 }, 2.9)
        }

        /* Domain cards stagger */
        if (domainCardsRef.current.length > 0) {
          gsap.fromTo(domainCardsRef.current,
            { opacity: 0, y: 40 },
            { opacity: 1, y: 0, duration: 0.55, stagger: 0.07, ease: 'power2.out',
              scrollTrigger: { trigger: domainsRef.current, start: 'top 80%' } }
          )
        }

        /* How it works — slide from left / bottom / right */
        const origins = [[-50, 0], [0, 50], [50, 0]]
        stepsRef.current.forEach((el, i) => {
          if (!el) return
          gsap.fromTo(el,
            { opacity: 0, x: origins[i][0], y: origins[i][1] },
            { opacity: 1, x: 0, y: 0, duration: 0.65, ease: 'power2.out',
              scrollTrigger: { trigger: el, start: 'top 87%' } }
          )
        })

        /* Pricing — scale in */
        pricingRef.current.forEach(el => {
          if (!el) return
          gsap.fromTo(el,
            { opacity: 0, scale: 0.9 },
            { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.4)',
              scrollTrigger: { trigger: el, start: 'top 89%' } }
          )
        })

        ScrollTrigger.refresh()

        cleanup = () => ScrollTrigger.getAll().forEach(t => t.kill())
      })
    })

    return () => { cleanup?.() }
  }, [domains])

  /* ════════════════════════════════════════════════════════════
     RENDER
  ════════════════════════════════════════════════════════════ */
  return (
    <div style={{ fontFamily: FONT, background: '#0a0f1a', color: '#fff', minHeight: '100dvh' }}>

      {/* ─────────────────────────────────────────────────────
          1. NAVBAR
      ───────────────────────────────────────────────────── */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
        height: 64,
        background: 'rgba(10,15,26,0.85)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
        display: 'flex', alignItems: 'center',
        padding: '0 clamp(1rem,4vw,2rem)',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>

          {/* Logo */}
          <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <svg width="24" height="24" viewBox="0 0 32 32" fill="none">
              <rect width="32" height="32" rx="8" fill="#0ea5e9"/>
              <circle cx="16" cy="14" r="6" stroke="white" strokeWidth="2.5"/>
              <circle cx="16" cy="14" r="2" fill="white"/>
              <path d="M16 20v5" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
            </svg>
            <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: '1.05rem' }}>
              <span style={{ color: '#fff' }}>Problem</span>
              <span style={{ color: '#0ea5e9' }}>Pool</span>
            </span>
          </Link>

          {/* Desktop links */}
          <div className="desktop-only" style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
            {([{ to: '/problems', label: 'Browse' }, { to: '/submit', label: 'Submit' }] as const).map(l => (
              <Link key={l.to} to={l.to} style={{ color: '#94a3b8', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 500, fontFamily: FONT, transition: 'color 120ms' }}
                onMouseEnter={e => (e.currentTarget.style.color = '#fff')}
                onMouseLeave={e => (e.currentTarget.style.color = '#94a3b8')}
              >{l.label}</Link>
            ))}
            <Link to="/auth" style={{
              display: 'inline-flex', alignItems: 'center',
              background: '#0ea5e9', color: '#fff',
              padding: '0.45rem 1.1rem', borderRadius: 9999,
              fontSize: '0.85rem', fontWeight: 600,
              textDecoration: 'none', fontFamily: FONT,
              transition: 'background 120ms',
            }}
              onMouseEnter={e => (e.currentTarget.style.background = '#0284c7')}
              onMouseLeave={e => (e.currentTarget.style.background = '#0ea5e9')}
            >Get 100 Free Credits</Link>
          </div>

          {/* Hamburger */}
          <button className="mobile-only" onClick={() => setMobileOpen(o => !o)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: '0.5rem', minWidth: 44, minHeight: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            aria-label="Toggle menu"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {mobileOpen
                ? <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>
                : <><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></>
              }
            </svg>
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div style={{
          position: 'fixed', top: 64, left: 0, right: 0, zIndex: 999,
          background: 'rgba(10,15,26,0.97)', backdropFilter: 'blur(12px)',
          borderBottom: '1px solid #1e293b',
          padding: '1.25rem clamp(1rem,4vw,2rem)',
          display: 'flex', flexDirection: 'column', gap: '0.5rem',
        }}>
          {([{ to: '/problems', label: 'Browse' }, { to: '/submit', label: 'Submit' }] as const).map(l => (
            <Link key={l.to} to={l.to} onClick={() => setMobileOpen(false)}
              style={{ color: '#94a3b8', textDecoration: 'none', fontSize: '1rem', fontWeight: 500, fontFamily: FONT, padding: '0.625rem 0', minHeight: 48, display: 'flex', alignItems: 'center' }}
            >{l.label}</Link>
          ))}
          <Link to="/auth" onClick={() => setMobileOpen(false)} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: '#0ea5e9', color: '#fff',
            padding: '0.75rem 1.25rem', borderRadius: 9999,
            fontSize: '0.95rem', fontWeight: 600,
            textDecoration: 'none', fontFamily: FONT, minHeight: 48, marginTop: '0.5rem',
          }}>Get 100 Free Credits</Link>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────
          2. TICKER STRIP
      ───────────────────────────────────────────────────── */}
      <div style={{
        marginTop: 64,
        background: 'rgba(14,165,233,0.08)',
        borderBottom: '1px solid rgba(14,165,233,0.15)',
        padding: '0.55rem 0', overflow: 'hidden',
      }}>
        <div className="ticker-inner">
          {[...ticker, ...ticker].map((p, i) => (
            <span key={`t${i}`} aria-hidden={i >= ticker.length ? 'true' : undefined} style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
              padding: '0 2rem',
              fontSize: '0.78rem', fontWeight: 500,
              color: '#94a3b8', whiteSpace: 'nowrap', fontFamily: FONT,
            }}>
              <span style={{ color: '#0ea5e9', fontSize: '0.45rem' }}>●</span>
              {(p as { domain?: { icon?: string } }).domain?.icon} {p.title}
              <DiffBadge diff={p.difficulty} />
            </span>
          ))}
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────
          3. HERO — Scrollytelling
          400vh desktop / 300vh mobile
      ───────────────────────────────────────────────────── */}
      <div ref={heroWrapRef} style={{ height: 'clamp(300vh,400vh,400vh)', position: 'relative' }}>
        <div style={{
          position: 'sticky', top: 0, height: '100vh',
          overflow: 'hidden',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {/* Dot grid bg */}
          <div style={{
            position: 'absolute', inset: 0, zIndex: 0,
            backgroundImage: 'radial-gradient(circle, #1e293b 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }} />
          {/* Radial glow */}
          <div style={{
            position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none',
            background: 'radial-gradient(ellipse 80% 60% at 50% 30%, rgba(14,165,233,0.08), transparent 70%)',
          }} />

          {/* ── PHASE 1 — always visible on load ────────── */}
          <div ref={phase1Ref} style={{
            position: 'absolute', zIndex: 10,
            textAlign: 'center',
            padding: '0 clamp(1rem,4vw,2rem)',
            maxWidth: 680, width: '100%',
          }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
              padding: '0.3rem 0.9rem',
              background: 'rgba(14,165,233,0.1)',
              border: '1px solid rgba(14,165,233,0.25)',
              borderRadius: 9999,
              fontSize: '0.72rem', fontWeight: 700, color: '#0ea5e9',
              letterSpacing: '0.05em', marginBottom: '1.5rem', fontFamily: FONT,
            }}>⚡ India's #1 Problem Statement Platform</div>

            <h1 style={{
              fontFamily: FONT,
              fontSize: 'clamp(2rem,5vw,3.75rem)',
              fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.1,
              color: '#fff', marginBottom: '1.25rem',
            }}>
              Every builder faces<br/>the same question.
            </h1>

            {/* Typewriter */}
            <div style={{
              fontFamily: FONT,
              fontSize: 'clamp(1.1rem,2.5vw,1.6rem)',
              fontWeight: 600, color: '#0ea5e9',
              minHeight: '2.4rem', letterSpacing: '-0.01em',
              marginBottom: '1.25rem',
            }}>
              <span className="typewriter-cursor">{typeText}</span>
            </div>

            <p style={{ fontFamily: FONT, fontSize: 'clamp(0.9rem,1.5vw,1.05rem)', color: '#94a3b8', lineHeight: 1.7 }}>
              10,000+ Indian students and hackers face this every semester.
            </p>
          </div>

          {/* ── PHASE 2 — problem cards ─────────────────── */}
          <div ref={phase2Ref} style={{
            position: 'absolute', zIndex: 10, opacity: 0,
            padding: '0 clamp(1rem,4vw,2rem)',
            width: '100%', maxWidth: 1100,
          }}>
            {/* Vertical rotated label */}
            <div ref={vertTextRef} style={{
              position: 'absolute',
              left: 'clamp(0.25rem,1.5vw,1.25rem)',
              top: '50%',
              transform: 'translateY(-50%) rotate(-90deg)',
              transformOrigin: 'center center',
              fontSize: '0.58rem', fontWeight: 700,
              letterSpacing: '0.18em', color: '#0ea5e9',
              whiteSpace: 'nowrap', fontFamily: FONT, opacity: 0,
            }}>REAL INDIA PROBLEMS • AI VALIDATED</div>

            {/* Problem count */}
            <div ref={counterRef} style={{
              position: 'absolute',
              right: 'clamp(0.25rem,1.5vw,1.25rem)',
              top: '50%', transform: 'translateY(-80%)',
              textAlign: 'right', opacity: 0,
            }}>
              <div style={{ fontFamily: FONT, fontSize: 'clamp(2rem,5vw,3.5rem)', fontWeight: 800, color: '#0ea5e9', lineHeight: 1 }}>112</div>
              <div style={{ fontFamily: FONT, fontSize: '0.68rem', color: '#94a3b8', fontWeight: 500, marginTop: '0.2rem' }}>problems across<br/>9 domains</div>
            </div>

            {/* Cards row */}
            <div style={{ display: 'flex', flexDirection: 'row', gap: 'clamp(0.6rem,1.5vw,1rem)', justifyContent: 'center', flexWrap: 'wrap' }}>
              {[
                { ref: card1Ref, domain: 'FINTECH',  title: 'Micro-lending gap for unbanked rural households', desc: 'No credit history, no collateral — millions of rural families remain locked out of formal lending systems.', diff: 'High'   },
                { ref: card2Ref, domain: 'EDTECH',   title: 'Dropout rate spikes after Class 8 in tier-3 towns', desc: 'Economic pressure, lack of mentors, and zero career visibility push students out before they can grow.',  diff: 'Medium' },
                { ref: card3Ref, domain: 'GOVTECH',  title: 'Pension disbursement delays in last-mile villages',  desc: 'Senior citizens travel hours and queue for hours just to receive monthly payments they are entitled to.', diff: 'High'   },
              ].map((c, i) => (
                <div key={i} ref={c.ref} style={{
                  background: '#111827',
                  border: '1px solid #1e293b',
                  borderLeft: '4px solid #0ea5e9',
                  borderRadius: 12,
                  padding: 'clamp(0.9rem,2vw,1.25rem)',
                  width: 'clamp(210px,27vw,295px)',
                  position: 'relative', opacity: 0, flexShrink: 0,
                }}>
                  <div style={{ fontFamily: FONT, fontSize: '0.62rem', fontWeight: 700, color: '#f5c842', letterSpacing: '0.1em', marginBottom: '0.45rem' }}>{c.domain}</div>
                  <div style={{ fontFamily: FONT, fontSize: 'clamp(0.78rem,1.1vw,0.9rem)', fontWeight: 700, color: '#fff', lineHeight: 1.4, marginBottom: '0.45rem' }}>{c.title}</div>
                  <div style={{ fontFamily: FONT, fontSize: '0.73rem', color: '#94a3b8', lineHeight: 1.6, marginBottom: '0.75rem' }}>{c.desc}</div>
                  <div style={{ position: 'absolute', bottom: '0.875rem', right: '0.875rem' }}>
                    <DiffBadge diff={c.diff} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── PHASE 3 — CTA ───────────────────────────── */}
          <div ref={phase3Ref} style={{
            position: 'absolute', zIndex: 10, opacity: 0,
            textAlign: 'center',
            padding: '0 clamp(1rem,4vw,2rem)',
            maxWidth: 680, width: '100%',
          }}>
            <h2 style={{ fontFamily: FONT, fontSize: 'clamp(2.25rem,5.5vw,4rem)', fontWeight: 800, color: '#fff', letterSpacing: '-0.03em', lineHeight: 1.05, marginBottom: '0.3rem' }}>
              Stop guessing.
            </h2>
            <h2 style={{
              fontFamily: FONT, fontSize: 'clamp(2.25rem,5.5vw,4rem)', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.05, marginBottom: '2rem',
              background: 'linear-gradient(90deg, #0ea5e9, #f5c842)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
            }}>Start building.</h2>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '0.875rem' }}>
              <Link to="/problems" style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                background: '#0ea5e9', color: '#fff',
                padding: '0.7rem 1.5rem', borderRadius: 10,
                fontFamily: FONT, fontSize: 'clamp(0.875rem,1.3vw,1rem)', fontWeight: 600,
                textDecoration: 'none', minHeight: 48, transition: 'background 120ms',
              }}
                onMouseEnter={e => (e.currentTarget.style.background = '#0284c7')}
                onMouseLeave={e => (e.currentTarget.style.background = '#0ea5e9')}
              >Browse Problems →</Link>

              <Link to="/auth" style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                background: 'transparent', color: '#fff',
                border: '1.5px solid #1e293b',
                padding: '0.7rem 1.5rem', borderRadius: 10,
                fontFamily: FONT, fontSize: 'clamp(0.875rem,1.3vw,1rem)', fontWeight: 600,
                textDecoration: 'none', minHeight: 48, transition: 'border-color 120ms',
              }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = '#0ea5e9')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = '#1e293b')}
              >Get 100 Free Credits</Link>
            </div>

            <p style={{ fontFamily: FONT, fontSize: '0.78rem', color: '#94a3b8', marginBottom: '1.75rem' }}>
              Free to join · 100 credits on signup · No subscription
            </p>

            {/* Social proof strip */}
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.875rem',
              background: '#111827', border: '1px solid #1e293b',
              borderRadius: 14, padding: '0.875rem 1.25rem',
            }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                {PROOF_INITIALS.map((init, i) => (
                  <div key={i} style={{
                    width: 32, height: 32, borderRadius: '50%',
                    background: PROOF_COLORS[i],
                    border: '2px solid #111827',
                    marginLeft: i === 0 ? 0 : -8,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.62rem', fontWeight: 700, color: '#fff',
                    fontFamily: FONT, flexShrink: 0,
                  }}>{init}</div>
                ))}
              </div>
              <div>
                <div style={{ fontFamily: FONT, fontSize: '0.8rem', fontWeight: 700, color: '#fff' }}>100+ problems submitted by real users</div>
                <div style={{ fontFamily: FONT, fontSize: '0.68rem', color: '#94a3b8', marginTop: '0.1rem' }}>across 9 Indian market domains</div>
              </div>
            </div>
          </div>

        </div>{/* /sticky */}
      </div>{/* /hero wrap */}

      {/* ─────────────────────────────────────────────────────
          4. EXPLORE BY DOMAIN
      ───────────────────────────────────────────────────── */}
      <section ref={domainsRef} style={{ padding: 'clamp(3.5rem,7vw,6rem) 0', background: '#0a0f1a' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 clamp(1rem,4vw,2rem)' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <h2 style={{ fontFamily: FONT, fontSize: 'clamp(1.5rem,3vw,2.25rem)', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em', marginBottom: '0.5rem' }}>
              Explore by Domain
            </h2>
            <p style={{ fontFamily: FONT, color: '#94a3b8', fontSize: '0.95rem' }}>Problems from every sector of the Indian market</p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(clamp(130px,18vw,175px), 1fr))',
            gap: 'clamp(0.6rem,1.5vw,1rem)',
          }}>
            {domains.map((d, i) => (
              <div key={d.slug}
                ref={el => { if (el) domainCardsRef.current[i] = el }}
                onClick={() => navigate('/problems')}
                style={{
                  background: '#111827', border: '1px solid #1e293b',
                  borderRadius: 14,
                  padding: 'clamp(1rem,2.5vw,1.5rem)',
                  cursor: 'pointer', position: 'relative', overflow: 'hidden',
                  opacity: 0,
                  transition: 'transform 200ms cubic-bezier(0.16,1,0.3,1), box-shadow 200ms, border-color 200ms',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = 'translateY(-8px)'
                  e.currentTarget.style.boxShadow = '0 0 0 1.5px rgba(14,165,233,0.5), 0 8px 32px rgba(14,165,233,0.12)'
                  e.currentTarget.style.borderColor = 'rgba(14,165,233,0.5)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.boxShadow = 'none'
                  e.currentTarget.style.borderColor = '#1e293b'
                }}
              >
                {/* Count badge */}
                <div style={{
                  position: 'absolute', top: '0.65rem', right: '0.65rem',
                  background: 'rgba(14,165,233,0.12)', color: '#0ea5e9',
                  borderRadius: 9999, fontSize: '0.62rem', fontWeight: 700,
                  padding: '0.15rem 0.45rem', fontFamily: FONT,
                }}>{d.problem_count}</div>

                <div style={{ fontSize: 'clamp(1.5rem,3vw,2rem)', marginBottom: '0.75rem', lineHeight: 1 }}>{d.icon}</div>
                <div style={{ fontFamily: FONT, fontSize: 'clamp(0.78rem,1.1vw,0.92rem)', fontWeight: 700, color: '#fff' }}>{d.name}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────
          5. HOW IT WORKS
      ───────────────────────────────────────────────────── */}
      <section style={{ padding: 'clamp(3.5rem,7vw,6rem) 0', background: '#0d1320' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto', padding: '0 clamp(1rem,4vw,2rem)' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <h2 style={{ fontFamily: FONT, fontSize: 'clamp(1.5rem,3vw,2.25rem)', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em', marginBottom: '0.5rem' }}>
              How It Works
            </h2>
            <p style={{ fontFamily: FONT, color: '#94a3b8', fontSize: '0.95rem' }}>From problem to product in 3 steps</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px,100%), 1fr))', gap: 'clamp(0.75rem,2vw,1.25rem)' }}>
            {[
              { icon: '🔍', num: '01', title: 'Browse Real Problems',  desc: 'Explore verified problem statements across 9 domains. Filter by difficulty, domain, or cost to build.' },
              { icon: '⚡', num: '02', title: 'Unlock & Validate',     desc: 'Use credits to unlock full problem details. AI scores tell you feasibility, difficulty, and build cost.' },
              { icon: '🚀', num: '03', title: 'Build & Launch',        desc: 'Get AI-generated build plans with tech stacks, timelines, and 3 different solution approaches.' },
            ].map((step, i) => (
              <div key={i}
                ref={el => { if (el) stepsRef.current[i] = el }}
                style={{
                  background: '#111827', border: '1px solid #1e293b',
                  borderRadius: 14,
                  padding: 'clamp(1.25rem,3vw,1.75rem)',
                  position: 'relative', overflow: 'hidden', opacity: 0,
                }}
              >
                {/* Faint bg number */}
                <div style={{
                  position: 'absolute', top: '-0.5rem', right: '0.5rem',
                  fontFamily: FONT,
                  fontSize: 'clamp(3.5rem,6vw,5rem)', fontWeight: 900,
                  color: 'rgba(14,165,233,0.05)',
                  lineHeight: 1, userSelect: 'none', letterSpacing: '-0.04em',
                }}>{step.num}</div>

                <div style={{ fontSize: '1.75rem', marginBottom: '1rem', lineHeight: 1 }}>{step.icon}</div>
                <h3 style={{ fontFamily: FONT, fontSize: 'clamp(0.95rem,1.3vw,1.05rem)', fontWeight: 700, color: '#fff', marginBottom: '0.6rem' }}>{step.title}</h3>
                <p style={{ fontFamily: FONT, fontSize: '0.875rem', color: '#94a3b8', lineHeight: 1.7 }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────
          6. CREDIT PACKS
      ───────────────────────────────────────────────────── */}
      <section style={{ padding: 'clamp(3.5rem,7vw,6rem) 0', background: '#0a0f1a' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 clamp(1rem,4vw,2rem)' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <h2 style={{ fontFamily: FONT, fontSize: 'clamp(1.5rem,3vw,2.25rem)', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em', marginBottom: '0.5rem' }}>
              Credit Packs
            </h2>
            <p style={{ fontFamily: FONT, color: '#94a3b8', fontSize: '0.95rem' }}>One-time purchase. No subscriptions. Ever.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px,100%), 1fr))', gap: 'clamp(0.75rem,2vw,1.25rem)', alignItems: 'start' }}>
            {CREDIT_PACKS.map((pack, i) => (
              <div key={pack.id}
                ref={el => { if (el) pricingRef.current[i] = el }}
                style={{
                  background: '#111827',
                  border: pack.popular ? '2px solid #0ea5e9' : '1px solid #1e293b',
                  borderRadius: 14,
                  padding: 'clamp(1.25rem,3vw,1.875rem)',
                  position: 'relative',
                  transform: pack.popular ? 'scale(1.04)' : 'scale(1)',
                  boxShadow: pack.popular ? '0 0 0 1px rgba(14,165,233,0.3), 0 8px 40px rgba(14,165,233,0.12)' : 'none',
                  opacity: 0,
                }}
              >
                {pack.popular && (
                  <div style={{
                    position: 'absolute', top: -13, left: '50%', transform: 'translateX(-50%)',
                    background: 'linear-gradient(90deg, #0ea5e9, #38bdf8)',
                    color: '#fff', fontSize: '0.6rem', fontWeight: 700,
                    padding: '0.22rem 0.9rem', borderRadius: 9999,
                    letterSpacing: '0.07em', whiteSpace: 'nowrap',
                    fontFamily: FONT, boxShadow: '0 2px 8px rgba(14,165,233,0.35)',
                  }}>MOST POPULAR</div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                  <span style={{ fontSize: '1.4rem' }}>{PACK_ICONS[pack.id]}</span>
                  <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: '1rem', color: '#fff' }}>{pack.name}</span>
                </div>

                <div style={{ fontFamily: FONT, fontSize: 'clamp(1.75rem,3.5vw,2.25rem)', fontWeight: 800, color: '#0ea5e9', letterSpacing: '-0.03em', lineHeight: 1 }}>
                  ₹{pack.price}
                </div>
                <div style={{ fontFamily: FONT, fontSize: '0.85rem', color: '#94a3b8', marginTop: '0.2rem', marginBottom: '1.25rem' }}>
                  {pack.credits} credits
                </div>

                {[
                  `${Math.floor(pack.credits / 10)} problem unlocks`,
                  `${Math.floor(pack.credits / 15)} AI build plans`,
                  'Never expires',
                ].map(feat => (
                  <div key={feat} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontFamily: FONT, fontSize: '0.82rem', color: '#94a3b8', marginBottom: '0.45rem' }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#3fb950" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    {feat}
                  </div>
                ))}

                <Link to="/auth" style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  width: '100%', marginTop: '1.25rem',
                  padding: '0.65rem 1rem',
                  background: pack.popular ? '#0ea5e9' : 'transparent',
                  color: pack.popular ? '#fff' : '#94a3b8',
                  border: pack.popular ? 'none' : '1.5px solid #1e293b',
                  borderRadius: 10,
                  fontFamily: FONT, fontSize: '0.9rem', fontWeight: 600,
                  textDecoration: 'none', minHeight: 44,
                  transition: 'all 120ms',
                }}
                  onMouseEnter={e => {
                    if (pack.popular) e.currentTarget.style.background = '#0284c7'
                    else { e.currentTarget.style.borderColor = '#0ea5e9'; e.currentTarget.style.color = '#fff' }
                  }}
                  onMouseLeave={e => {
                    if (pack.popular) e.currentTarget.style.background = '#0ea5e9'
                    else { e.currentTarget.style.borderColor = '#1e293b'; e.currentTarget.style.color = '#94a3b8' }
                  }}
                >Get Started</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────
          7. FOOTER
      ───────────────────────────────────────────────────── */}
      <footer style={{
        background: '#060d18', borderTop: '1px solid #1e293b',
        padding: 'clamp(1.5rem,4vw,2.5rem) clamp(1rem,4vw,2rem)',
      }}>
        <div style={{
          maxWidth: 1200, margin: '0 auto',
          display: 'flex', flexWrap: 'wrap',
          gap: '1rem', alignItems: 'center', justifyContent: 'space-between',
        }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <svg width="20" height="20" viewBox="0 0 32 32" fill="none">
              <rect width="32" height="32" rx="8" fill="#0ea5e9"/>
              <circle cx="16" cy="14" r="6" stroke="white" strokeWidth="2.5"/>
              <circle cx="16" cy="14" r="2" fill="white"/>
              <path d="M16 20v5" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
            </svg>
            <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.9rem', color: '#fff' }}>ProblemPool</span>
            <span style={{ fontFamily: FONT, color: '#94a3b8', fontSize: '0.8rem' }}>© {new Date().getFullYear()}</span>
          </div>

          {/* Links */}
          <div style={{ display: 'flex', gap: 'clamp(0.75rem,2vw,1.5rem)', flexWrap: 'wrap', alignItems: 'center' }}>
            {([
              { to: '/problems', label: 'Browse' },
              { to: '/submit',   label: 'Submit' },
              { to: '/auth',     label: 'Sign In' },
              { to: '/privacy',  label: 'Privacy Policy' },
              { to: '/terms',    label: 'Terms of Service' },
            ] as const).map(l => (
              <Link key={l.to} to={l.to} style={{
                color: '#94a3b8', textDecoration: 'none',
                fontSize: '0.82rem', fontFamily: FONT,
                transition: 'color 120ms', minHeight: 44,
                display: 'inline-flex', alignItems: 'center',
              }}
                onMouseEnter={e => (e.currentTarget.style.color = '#fff')}
                onMouseLeave={e => (e.currentTarget.style.color = '#94a3b8')}
              >{l.label}</Link>
            ))}
          </div>
        </div>

        <div style={{ maxWidth: 1200, margin: '1.25rem auto 0', textAlign: 'center', fontFamily: FONT, fontSize: '0.78rem', color: '#94a3b8' }}>
          Built for Indian builders. Made with ❤️ in India.
        </div>
      </footer>

    </div>
  )
}