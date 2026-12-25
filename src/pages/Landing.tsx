import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle, Zap, Search, Globe, Target, Sparkles, FileText } from 'lucide-react'
import { supabase } from '../lib/supabase'
import DomainCard from '../components/DomainCard'
import type { Domain, Problem } from '../types'
import { CREDIT_PACKS } from '../types'
import { SHOW_BILLING_UI } from '../config/features'
import { CAREER_TRACK_OPTIONS } from '../config/careerTracks'
import { gsap, useGsap } from '../lib/animations'

/* ── Domain image mapping ──────────────────────────────── */
const DOMAIN_IMAGES: Record<string, string> = {
  agritech:     'photo-1625246333195-78d9c38ad449',
  cleantech:    'photo-1466611653911-95081537e5b7',
  edtech:       'photo-1524178232363-1fb2b075b655',
  fintech:      'photo-1579621970563-ebec7560ff3e',
  govtech:      'photo-1529107386315-e1a2ed48a620',
  healthtech:   'photo-1559757148-5c350d0d3c56',
  logistics:    'photo-1586528116311-ad8dd3c8310d',
  retailtech:   'photo-1441986300917-64674bd600d8',
  socialimpact: 'photo-1531206715517-5c0ba140b2b8',
}

const PACK_ICONS: Record<string, string> = {
  basic:    '⚡',
  standard: '🚀',
  pro:      '💎',
}

const PORTFOLIO_CARDS = [
  {
    icon: <Target size={21} />,
    title: 'Pick a Real Problem',
    desc: 'Real problems from AgriTech to FinTech, written from real user pain — not made up by professors.',
  },
  {
    icon: <Sparkles size={21} />,
    title: 'Get Your AI Build Plan',
    desc: 'Tech stack, timeline, feature list, MVP scope. Everything you need to start building today.',
  },
  {
    icon: <FileText size={21} />,
    title: 'Add It to Your Resume',
    desc: 'Stand out from the thousands of students who built the same Amazon clone.',
  },
]

const PLAN_PREVIEWS = [
  {
    id: 'portfolio',
    label: 'Portfolio',
    tagline: '4-week MVP',
    problem: 'Rural Exam Doubt Support',
    stack: ['React + Vite', 'Supabase', 'Groq API'],
    sections: [
      {
        label: 'Core Features',
        items: ['Photo + text doubt intake', 'Step-by-step AI hints (not just answers)', 'Teacher escalation queue', 'Low-bandwidth offline cache'],
      },
      {
        label: 'Roadmap',
        items: ['Week 1: auth + doubt inbox', 'Week 2: AI hint flow', 'Week 3: teacher dashboard', 'Week 4: school pilot + feedback'],
      },
      {
        label: 'Key Risks',
        items: ['Patchy rural connectivity', 'AI giving away answers instead of coaching', 'Keeping hints aligned to the syllabus'],
      },
    ],
  },
  {
    id: 'hackathon',
    label: 'Hackathon',
    tagline: '36-hour build',
    problem: 'Rural Exam Doubt Support',
    stack: ['React', 'Supabase Edge Functions', 'Groq API'],
    sections: [
      {
        label: 'Demo Scope',
        items: ['One subject, one grade level', 'Seeded exam question bank', 'Live student → AI hint → teacher flow', 'Judge dashboard with resolution stats'],
      },
      {
        label: 'Build Order',
        items: ['Hours 0–6: schema + auth', 'Hours 6–18: hint pipeline', 'Hours 18–30: teacher queue + UI', 'Hours 30–36: demo data + polish'],
      },
      {
        label: 'Key Risks',
        items: ['Model latency during live demo', 'Scope creep into full LMS', 'Unclear escalation UX'],
      },
    ],
  },
  {
    id: 'startup',
    label: 'Startup',
    tagline: 'Pilot-ready plan',
    problem: 'Rural Exam Doubt Support',
    stack: ['React + Supabase', 'Groq + regional language layer', 'WhatsApp / SMS bridge'],
    sections: [
      {
        label: 'MVP Focus',
        items: ['Teacher-in-the-loop doubt triage', 'Curriculum-aligned hint library', 'School-level usage analytics', 'Human review for flagged doubts'],
      },
      {
        label: 'Go-to-Market',
        items: ['Pilot with 3 low-fee private schools', 'Train 10 champion teachers', 'Measure exam confidence before/after', 'Expand via school network referrals'],
      },
      {
        label: 'Key Risks',
        items: ['Trust & safety for student data', 'Teacher adoption and training time', 'Support costs across local languages'],
      },
    ],
  },
] as const

type PlanPreviewId = (typeof PLAN_PREVIEWS)[number]['id']

export default function Landing() {
  const [domains, setDomains] = useState<Domain[]>([])
  const [domainsLoaded, setDomainsLoaded] = useState(false)
  const [ticker, setTicker] = useState<Problem[]>([])
  const [problemCount, setProblemCount] = useState(141)
  const [planTab, setPlanTab] = useState<PlanPreviewId>('portfolio')
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])

  useEffect(() => {
    let active = true

    // Column-level grants on `problems` hide internal columns from browsers, so
    // don't rely on the embedded `problems(count)` aggregate (it needs
    // table-level SELECT). Fetch domains and approved domain_ids separately.
    const loadLandingData = async () => {
      const [domainsRes, domainCountsRes, countRes, tickerRes] = await Promise.all([
        supabase.from('domains').select('*').order('name'),
        supabase.from('problems').select('domain_id').eq('is_approved', true).limit(1000),
        supabase.from('problems').select('id', { count: 'exact', head: true }).eq('is_approved', true),
        supabase
          .from('problems')
          .select('id, title, difficulty, domain:domains(name, icon)')
          .eq('is_approved', true)
          .order('created_at', { ascending: false })
          .limit(20),
      ])

      if (!active) return

      if (domainsRes.data) {
        const counts = new Map<string, number>()
        for (const row of (domainCountsRes.data ?? []) as { domain_id: string | null }[]) {
          if (row.domain_id) counts.set(row.domain_id, (counts.get(row.domain_id) ?? 0) + 1)
        }
        const countByDomain = domainCountsRes.error ? null : counts
        setDomains(domainsRes.data.map((d: Domain) => ({
          ...d,
          problem_count: countByDomain ? (countByDomain.get(d.id) ?? 0) : undefined,
        })))
      }
      setDomainsLoaded(true)
      if (!countRes.error && typeof countRes.count === 'number') setProblemCount(countRes.count)
      if (tickerRes.data) setTicker(tickerRes.data as unknown as Problem[])
    }

    loadLandingData()
    return () => { active = false }
  }, [])

  const domainCount = domains.length || 9
  const stats = [
    { value: problemCount, label: 'Problems' },
    { value: domainCount, label: 'Domains' },
    { value: CAREER_TRACK_OPTIONS.length, label: 'Career Tracks' },
  ]
  const activePlan = PLAN_PREVIEWS.find(p => p.id === planTab) ?? PLAN_PREVIEWS[0]

  /* ── GSAP: hero timeline, ambient orbs, count-up & scroll reveals ── */
  useGsap((scope) => {
    // Slow floating ambient orbs
    scope.querySelectorAll<HTMLElement>('[data-orb]').forEach((orb, i) => {
      gsap.to(orb, {
        x: i % 2 === 0 ? 28 : -32,
        y: i % 2 === 0 ? -18 : 22,
        scale: 1.08,
        duration: 9 + i * 2.5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })
    })

    // Hero entrance timeline
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.08 })
    tl.fromTo('[data-hero-badge]', { opacity: 0, y: 16, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.5 })
      .fromTo('[data-hero-line]', { opacity: 0, y: 38 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.12 }, '-=0.22')
      .fromTo('[data-hero-sub]', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6 }, '-=0.45')
      .fromTo('[data-hero-cta]', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.55, stagger: 0.08 }, '-=0.4')
      .fromTo('[data-hero-stats]', { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.6 }, '-=0.38')

    // Stat count-up
    scope.querySelectorAll<HTMLElement>('[data-count-to]').forEach(el => {
      const target = Number(el.dataset.countTo || '0')
      const counter = { val: 0 }
      gsap.to(counter, {
        val: target,
        duration: 1.3,
        delay: 0.55,
        ease: 'power2.out',
        onUpdate: () => { el.textContent = String(Math.round(counter.val)) },
        onComplete: () => { el.textContent = String(target) },
      })
    })

    // Scroll-triggered reveals for static sections
    scope.querySelectorAll<HTMLElement>('[data-reveal]').forEach(el => {
      gsap.from(el, {
        opacity: 0,
        y: 26,
        duration: 0.7,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 86%', once: true },
      })
    })
    scope.querySelectorAll<HTMLElement>('[data-reveal-group]').forEach(group => {
      const items = group.querySelectorAll<HTMLElement>('[data-reveal-item]')
      if (!items.length) return
      gsap.from(items, {
        opacity: 0,
        y: 30,
        duration: 0.65,
        ease: 'power3.out',
        stagger: 0.09,
        scrollTrigger: { trigger: group, start: 'top 84%', once: true },
      })
    })
  }, [], rootRef)

  /* ── GSAP: domain cards appear after Supabase resolves ── */
  useGsap((scope) => {
    const cards = scope.querySelectorAll<HTMLElement>('[data-domain-card]')
    if (!cards.length) return
    gsap.from(cards, {
      opacity: 0,
      y: 28,
      scale: 0.97,
      duration: 0.6,
      ease: 'power3.out',
      stagger: 0.055,
      scrollTrigger: { trigger: cards[0], start: 'top 88%', once: true },
    })
  }, [domains.length], rootRef)

  const steps = [
    {
      icon: <Search size={22} />,
      title: 'Browse Real Problems',
      desc: `Explore verified problem statements across ${domainCount} domains, each scored by AI for quality and feasibility.`,
    },
    {
      icon: <Zap size={22} />,
      title: 'Unlock Full Details',
      desc: 'Get the complete problem context, who faces it, why it matters, and your AI build plan — in one click.',
    },
    {
      icon: <Globe size={22} />,
      title: 'Build & Launch',
      desc: 'Get AI-generated build plans with tech stacks, timelines, and MVP roadmaps to start shipping.',
    },
  ]

  return (
    <div ref={rootRef} className="page-enter">

      {/* ── Ticker ──────────────────────────────────────── */}
      {ticker.length > 0 && (
        <div className="ticker-wrap">
          <div className="ticker-inner">
            {/* First copy — visible to screen readers */}
            {ticker.map((p, i) => (
              <span key={`a-${p.id}-${i}`} style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                padding: '0 2rem',
                fontSize: 'var(--text-xs)',
                color: 'var(--color-text-muted)',
                whiteSpace: 'nowrap',
              }}>
                <span style={{ color: 'var(--color-primary)', fontSize: '0.5rem' }}>●</span>
                {(p as unknown as { domain: { icon: string } }).domain?.icon} {p.title}
                <span className={`badge badge-${p.difficulty?.toLowerCase()}`} style={{ fontSize: '0.63rem', padding: '0.1rem 0.4rem' }}>
                  {p.difficulty}
                </span>
              </span>
            ))}
            {/* Second copy — duplicate for CSS scroll loop, hidden from screen readers and search bots */}
            {ticker.map((p, i) => (
              <span key={`b-${p.id}-${i}`} aria-hidden="true" style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                padding: '0 2rem',
                fontSize: 'var(--text-xs)',
                color: 'var(--color-text-muted)',
                whiteSpace: 'nowrap',
              }}>
                <span style={{ color: 'var(--color-primary)', fontSize: '0.5rem' }}>●</span>
                {(p as unknown as { domain: { icon: string } }).domain?.icon} {p.title}
                <span className={`badge badge-${p.difficulty?.toLowerCase()}`} style={{ fontSize: '0.63rem', padding: '0.1rem 0.4rem' }}>
                  {p.difficulty}
                </span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* ── Hero ────────────────────────────────────────── */}
      <section style={{ position: 'relative', overflow: 'hidden' }}>
        {/* Dot grid + glow layers */}
        <div className="hero-dot-grid" style={{ position: 'absolute', inset: 0, zIndex: 0 }} />
        <div className="hero-glow" style={{ position: 'absolute', inset: 0, zIndex: 1 }} />
        {/* Floating ambient orbs */}
        <div
          className="hero-orb"
          data-orb
          style={{
            top: '-150px', right: '-70px', width: 430, height: 400,
            background: 'radial-gradient(circle, rgba(99,102,241,0.55), rgba(99,102,241,0) 70%)',
          }}
        />
        <div
          className="hero-orb"
          data-orb
          style={{
            bottom: '-170px', left: '-110px', width: 440, height: 400,
            background: 'radial-gradient(circle, rgba(34,211,238,0.42), rgba(34,211,238,0) 70%)',
          }}
        />
        <div
          className="hero-orb"
          data-orb
          style={{
            top: '28%', left: '44%', width: 340, height: 300,
            background: 'radial-gradient(circle, rgba(59,130,246,0.28), rgba(59,130,246,0) 70%)',
          }}
        />

        <div style={{
          position: 'relative', zIndex: 2,
          padding: isMobile ? '72px 16px 48px' : 'clamp(4.5rem, 9vw, 7rem) 0 clamp(3.5rem, 7vw, 5rem)',
          textAlign: 'center',
        }}>
          <div style={{ maxWidth: 940, margin: '0 auto', padding: '0 clamp(0px, 2vw, 16px)' }}>
            {/* Badge */}
            <div data-hero-badge style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
              padding: '0.42rem 1rem',
              background: 'var(--gradient-electric-soft)',
              border: '1px solid rgba(34,211,238,0.28)',
              borderRadius: '9999px',
              fontSize: 'var(--text-xs)',
              fontWeight: 600,
              color: 'var(--color-primary)',
              marginBottom: '1.5rem',
              letterSpacing: '0.02em',
              boxShadow: '0 8px 24px rgba(3,7,15,0.18)',
            }}>
              <Zap size={12} fill="currentColor" />
              {problemCount} curated problems · {domainCount} domains · Built for builders everywhere
            </div>

            {/* Heading */}
            <h1
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: isMobile ? 'clamp(2.1rem, 10.5vw, 3rem)' : 'clamp(2.5rem, 5.6vw, 4.75rem)',
                fontWeight: 800,
                letterSpacing: '-0.035em',
                lineHeight: 1.06,
                marginBottom: '1.35rem',
                color: 'var(--color-text)',
              }}
            >
              <span data-hero-line style={{ display: 'block' }}>Find Real Problems.</span>
              <span data-hero-line className="text-gradient" style={{ display: 'block' }}>Build Real Solutions.</span>
            </h1>

            {/* Subheading */}
            <p
              data-hero-sub
              style={{
                fontSize: isMobile ? '1rem' : 'clamp(1rem, 1.5vw, 1.2rem)',
                color: 'var(--color-text-muted)',
                maxWidth: '54ch',
                margin: '0 auto 2.25rem',
                lineHeight: 1.65,
              }}
            >
              Stop building todo apps. Pick a real-world problem and ship a project that stands out.
            </p>

            {/* CTAs */}
            <div
              style={{
                display: 'flex',
                gap: isMobile ? '12px' : '0.85rem',
                justifyContent: 'center',
                flexDirection: isMobile ? 'column' : 'row',
                alignItems: 'center',
                padding: isMobile ? '0 8px' : 0,
              }}
            >
              <Link
                to="/problems"
                data-hero-cta
                className="btn btn-primary btn-lg"
                style={{ width: isMobile ? '100%' : undefined, justifyContent: 'center' }}
              >
                Browse Problems <ArrowRight size={18} className="btn-arrow" />
              </Link>
              {SHOW_BILLING_UI ? (
                <Link
                  to="/auth"
                  data-hero-cta
                  className="btn btn-secondary btn-lg"
                  style={{ width: isMobile ? '100%' : undefined, justifyContent: 'center' }}
                >
                  Get 100 Free Credits
                </Link>
              ) : (
                <Link
                  to="/submit"
                  data-hero-cta
                  className="btn btn-secondary btn-lg"
                  style={{ width: isMobile ? '100%' : undefined, justifyContent: 'center' }}
                >
                  Submit a Problem
                </Link>
              )}
            </div>

            {/* ── Stat bar ─────────────────────── */}
            <div
              data-hero-stats
              style={{
                display: 'flex',
                gap: isMobile ? '12px' : '32px',
                justifyContent: 'center',
                alignItems: 'center',
                padding: isMobile ? '14px 12px' : '18px 32px',
                background: 'var(--color-card)',
                border: '1px solid var(--color-border)',
                borderRadius: '16px',
                marginTop: '2.25rem',
                width: '100%',
                maxWidth: 620,
                marginInline: 'auto',
                boxSizing: 'border-box',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              {stats.map((stat, i) => (
                <StatItem key={stat.label} stat={stat} isMobile={isMobile} showDivider={i > 0} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Portfolio Hook ──────────────────────────────── */}
      <section style={{ padding: isMobile ? '48px 16px' : 'clamp(4rem, 7vw, 6rem) 24px', position: 'relative' }}>
        <div style={{ maxWidth: 1040, margin: '0 auto' }}>
          <div data-reveal style={{ textAlign: 'center', marginBottom: isMobile ? '2rem' : '2.75rem' }}>
            <span className="eyebrow" style={{ marginBottom: '0.7rem' }}>Why ProblemPool</span>
            <h2 style={{
              fontSize: isMobile ? '1.65rem' : 'clamp(1.8rem, 3.4vw, 2.5rem)',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              color: 'var(--color-text)',
              marginBottom: '0.9rem',
            }}>
              Your next project.<br />
              <span className="text-gradient">Your next job.</span>
            </h2>
            <p style={{
              color: 'var(--color-text-muted)',
              maxWidth: '58ch',
              margin: '0 auto',
              lineHeight: 1.7,
              fontSize: isMobile ? '0.92rem' : 'var(--text-sm)',
            }}>
              Recruiters have seen 1000 todo apps and weather clones.
              ProblemPool gives you real-world startup problems — with an AI
              build plan, tech stack, and MVP roadmap — so you ship something
              that actually belongs in your resume.
            </p>
          </div>
          <div
            data-reveal-group
            style={{
              display: 'grid',
              gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)',
              gap: '1.15rem',
            }}
          >
            {PORTFOLIO_CARDS.map(card => (
              <div
                key={card.title}
                data-reveal-item
                className="card card-interactive"
                style={{
                  padding: isMobile ? '1.35rem' : '1.85rem 1.6rem',
                  textAlign: 'left',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                }}
              >
                <div style={{
                  width: 44, height: 44,
                  borderRadius: 12,
                  background: 'var(--gradient-electric-soft)',
                  border: '1px solid rgba(34,211,238,0.20)',
                  color: 'var(--color-primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  {card.icon}
                </div>
                <h3 style={{
                  color: 'var(--color-text)',
                  fontWeight: 700,
                  fontSize: 'var(--text-base)',
                }}>
                  {card.title}
                </h3>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.92rem', lineHeight: 1.65 }}>
                  {card.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Domains ─────────────────────────────────────── */}
      <section style={{ padding: 'clamp(2.5rem, 5vw, 5rem) 0' }}>
        <div className="container-wide">
          <div data-reveal style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <span className="eyebrow" style={{ marginBottom: '0.7rem' }}>{domainCount} Domains</span>
            <h2 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'var(--text-xl)', fontWeight: 800,
              letterSpacing: '-0.03em', marginBottom: '0.5rem',
            }}>
              Explore by <span className="text-gradient">Domain</span>
            </h2>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
              Problems from every sector of the global market
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(min(200px, 100%), 1fr))',
            gap: '1rem',
          }}>
            {!domainsLoaded
              ? Array.from({ length: 9 }).map((_, i) => (
                  <div key={i} className="card" style={{ padding: '1.25rem', height: 160 }}>
                    <div className="skeleton" style={{ height: '1.75rem', width: '2rem', marginBottom: '0.5rem', borderRadius: 'var(--radius-sm)' }} />
                    <div className="skeleton" style={{ height: '1rem', width: '70%', marginBottom: '0.5rem' }} />
                    <div className="skeleton" style={{ height: '0.875rem', width: '90%' }} />
                  </div>
                ))
              : domains.length === 0
                ? (
                    <p style={{ gridColumn: '1 / -1', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
                      Couldn’t load domains right now. Please refresh the page to try again.
                    </p>
                  )
                : domains.map(d => (
                    <DomainCard
                      key={d.id}
                      domain={d}
                      imageId={DOMAIN_IMAGES[d.slug] || DOMAIN_IMAGES[d.name?.toLowerCase()] || undefined}
                    />
                  ))
            }
          </div>
        </div>
      </section>

      {/* ── How it works ────────────────────────────────── */}
      <section style={{
        padding: 'clamp(3.5rem, 7vw, 5.5rem) 0',
        background: 'radial-gradient(650px 320px at 84% 0%, rgba(99,102,241,0.12), transparent 70%), var(--color-surface)',
        borderTop: '1px solid var(--color-border)',
        borderBottom: '1px solid var(--color-border)',
      }}>
        <div className="container">
          <div data-reveal style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <span className="eyebrow" style={{ marginBottom: '0.7rem' }}>3 Steps</span>
            <h2 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'var(--text-xl)', fontWeight: 800,
              letterSpacing: '-0.03em', marginBottom: '0.5rem',
            }}>
              How <span className="text-gradient">It Works</span>
            </h2>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
              From problem to product in 3 steps
            </p>
          </div>
          <div
            data-reveal-group
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap: '1.25rem' }}
          >
            {steps.map((step, i) => (
              <div
                key={i}
                data-reveal-item
                className="card card-interactive"
                style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '0.875rem' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                  <div style={{
                    width: 46, height: 46, borderRadius: 13,
                    background: 'var(--gradient-electric-soft)',
                    border: '1px solid rgba(34,211,238,0.20)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'var(--color-primary)', flexShrink: 0,
                  }}>
                    {step.icon}
                  </div>
                  <span style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.9rem', fontWeight: 800,
                    color: 'var(--color-border)',
                    lineHeight: 1, letterSpacing: '-0.04em',
                    userSelect: 'none',
                  }}>
                    0{i + 1}
                  </span>
                </div>
                <span style={{
                  fontSize: '0.65rem', fontWeight: 700,
                  color: 'var(--color-text-faint)',
                  letterSpacing: '0.14em', textTransform: 'uppercase',
                }}>
                  Step {i + 1}
                </span>
                <h3 style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'var(--text-base)', fontWeight: 700,
                  marginTop: '-0.5rem',
                }}>
                  {step.title}
                </h3>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', lineHeight: 1.65 }}>
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Sample AI build plan ────────────────────────── */}
      <section style={{ padding: isMobile ? '48px 16px' : 'clamp(4rem, 7vw, 6rem) 24px', position: 'relative' }}>
        <div style={{ maxWidth: 1040, margin: '0 auto' }}>
          <div data-reveal style={{ textAlign: 'center', marginBottom: isMobile ? '1.75rem' : '2.5rem' }}>
            <span className="eyebrow" style={{ marginBottom: '0.7rem' }}>Sample Output</span>
            <h2 style={{
              fontSize: isMobile ? '1.65rem' : 'clamp(1.8rem, 3.4vw, 2.5rem)',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              color: 'var(--color-text)',
              marginBottom: '0.9rem',
            }}>
              See the <span className="text-gradient">AI build plan</span><br />
              before you start.
            </h2>
            <p style={{
              color: 'var(--color-text-muted)',
              maxWidth: '58ch',
              margin: '0 auto',
              lineHeight: 1.7,
              fontSize: isMobile ? '0.92rem' : 'var(--text-sm)',
            }}>
              Every problem unlocks a tailored plan with a tech stack, build roadmap, and key risks.
              Here is an illustrative preview for one real ProblemPool problem.
            </p>
          </div>

          <div
            data-reveal
            className="card"
            style={{
              maxWidth: 860,
              margin: '0 auto',
              padding: isMobile ? '1.15rem' : '1.75rem',
              borderRadius: 20,
              boxShadow: 'var(--shadow-lg, 0 20px 50px rgba(3,7,15,0.18))',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }} role="tablist" aria-label="Sample build plan contexts">
              {PLAN_PREVIEWS.map(plan => {
                const selected = plan.id === planTab
                return (
                  <button
                    key={plan.id}
                    id={`plan-tab-${plan.id}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls="plan-preview-panel"
                    onClick={() => setPlanTab(plan.id)}
                    className={`btn btn-sm ${selected ? 'btn-primary' : 'btn-ghost'}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      border: selected ? undefined : '1px solid var(--color-border)',
                    }}
                  >
                    {plan.label}
                    <span style={{ fontSize: '0.68rem', opacity: 0.72, fontWeight: 500 }}>{plan.tagline}</span>
                  </button>
                )
              })}
            </div>

            <div
              id="plan-preview-panel"
              role="tabpanel"
              aria-labelledby={`plan-tab-${activePlan.id}`}
              style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}
            >
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.6rem',
                paddingBottom: '0.9rem',
                borderBottom: '1px solid var(--color-border)',
              }}>
                <div>
                  <div style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--color-text-faint)', marginBottom: '0.2rem' }}>
                    Example problem
                  </div>
                  <div style={{ fontWeight: 700, color: 'var(--color-text)', fontSize: 'var(--text-base)' }}>
                    {activePlan.problem}
                  </div>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                  {activePlan.stack.map(tech => (
                    <span key={tech} className="badge badge-primary" style={{ fontSize: '0.7rem', padding: '2px 8px' }}>
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)',
                gap: '1rem',
              }}>
                {activePlan.sections.map(section => (
                  <div key={section.label} style={{
                    background: 'var(--color-surface-2)',
                    borderRadius: 'var(--radius-md)',
                    padding: '0.95rem',
                    border: '1px solid var(--color-border)',
                  }}>
                    <div style={{
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      color: 'var(--color-primary)',
                      marginBottom: '0.55rem',
                    }}>
                      {section.label}
                    </div>
                    <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.42rem' }}>
                      {section.items.map(item => (
                        <li key={item} style={{ display: 'flex', gap: '0.45rem', alignItems: 'flex-start', fontSize: '0.82rem', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>
                          <CheckCircle size={13} style={{ color: 'var(--color-success)', flexShrink: 0, marginTop: 2 }} />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginTop: '1.35rem' }}>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-faint)', marginBottom: '0.85rem' }}>
              Illustrative preview. Your plan is generated for the problem you choose.
            </p>
            <Link to="/problems" className="btn btn-primary">
              Generate my build plan <ArrowRight size={16} className="btn-arrow" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Pricing ─────────────────────────────────────── */}
      {SHOW_BILLING_UI && (
      <section style={{ padding: 'clamp(3.5rem, 7vw, 5.5rem) 0' }}>
        <div className="container">
          <div data-reveal style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <span className="eyebrow" style={{ marginBottom: '0.7rem' }}>Pricing</span>
            <h2 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'var(--text-xl)', fontWeight: 800,
              letterSpacing: '-0.03em', marginBottom: '0.5rem',
            }}>
              Credit Packs
            </h2>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
              One-time purchase. No subscriptions. Ever.
            </p>
          </div>

          <div
            data-reveal-group
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))',
              gap: '1.25rem',
              maxWidth: 860, margin: '0 auto',
            }}
          >
            {CREDIT_PACKS.map(pack => (
              <div
                key={pack.id}
                data-reveal-item
                className={`card ${pack.popular ? 'card-glow' : 'card-interactive'}`}
                style={{
                  padding: '1.875rem',
                  position: 'relative',
                  border: pack.popular ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                  transition: 'all var(--transition-base)',
                }}
              >
                {pack.popular && (
                  <div style={{
                    position: 'relative',
                    display: 'inline-block',
                    alignSelf: 'flex-start',
                    marginBottom: '0.75rem',
                    background: 'var(--gradient-electric)',
                    color: '#fff', fontSize: '0.65rem', fontWeight: 700,
                    padding: '0.22rem 0.875rem',
                    borderRadius: '9999px', letterSpacing: '0.06em',
                    whiteSpace: 'nowrap', boxShadow: '0 4px 16px rgba(99,102,241,0.4)',
                  }}>
                    MOST POPULAR
                  </div>
                )}

                {/* Pack icon + name */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1rem' }}>
                  <span style={{ fontSize: '1.5rem' }}>{PACK_ICONS[pack.id]}</span>
                  <h3 style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'var(--text-base)', fontWeight: 700,
                  }}>
                    {pack.name}
                  </h3>
                </div>

                <div style={{
                  fontSize: 'var(--text-xl)', fontWeight: 800,
                  color: 'var(--color-primary)',
                  letterSpacing: '-0.02em',
                  fontFamily: 'var(--font-display)',
                }}>
                  ₹{pack.price}
                </div>
                <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', marginBottom: '1.25rem', marginTop: '0.25rem' }}>
                  {pack.credits} credits
                </div>

                {[
                  `${Math.floor(pack.credits / 10)} problem unlocks`,
                  `${Math.floor(pack.credits / 15)} AI build plans`,
                  'Never expires',
                ].map(feat => (
                  <div key={feat} style={{
                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                    fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)',
                    marginBottom: '0.45rem',
                  }}>
                    <CheckCircle size={13} style={{ color: 'var(--color-success)', flexShrink: 0 }} />
                    {feat}
                  </div>
                ))}

                <Link
                  to="/auth"
                  className={`btn ${pack.popular ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ width: '100%', marginTop: '1.25rem', justifyContent: 'center' }}
                >
                  Get Started
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* ── Final CTA band ──────────────────────────────── */}
      <section data-reveal style={{ padding: isMobile ? '40px 16px 8px' : 'clamp(3.5rem, 7vw, 5rem) 24px 12px' }}>
        <div className="container" style={{ maxWidth: 1040 }}>
          <div className="cta-band">
            <div className="cta-band-inner" style={{ textAlign: 'center' }}>
              <span className="eyebrow" style={{ marginBottom: '0.75rem' }}>Start Building</span>
              <h2 style={{
                fontFamily: 'var(--font-display)',
                fontSize: isMobile ? '1.55rem' : 'clamp(1.7rem, 3.4vw, 2.4rem)',
                fontWeight: 800,
                letterSpacing: '-0.03em',
                marginBottom: '0.8rem',
              }}>
                Your next project starts with a <span className="text-gradient">real problem.</span>
              </h2>
              <p style={{
                color: 'var(--color-text-muted)',
                maxWidth: '50ch',
                margin: '0 auto 1.75rem',
                fontSize: 'var(--text-sm)',
                lineHeight: 1.7,
              }}>
                {problemCount} real-world problems across {domainCount} domains, each with an AI build plan, tech stack and MVP roadmap. Pick one and start shipping.
              </p>
              <div style={{
                display: 'flex',
                gap: '0.75rem',
                justifyContent: 'center',
                flexDirection: isMobile ? 'column' : 'row',
                alignItems: 'center',
              }}>
                <Link to="/problems" className="btn btn-primary btn-lg" style={{ width: isMobile ? '100%' : undefined }}>
                  Browse Problems <ArrowRight size={18} className="btn-arrow" />
                </Link>
                <Link to="/submit" className="btn btn-secondary btn-lg" style={{ width: isMobile ? '100%' : undefined }}>
                  Submit a Problem
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

function StatItem({ stat, isMobile, showDivider }: { stat: { value: number; label: string }; isMobile: boolean; showDivider: boolean }) {
  return (
    <>
      {showDivider && <div style={{ width: '1px', height: 34, background: 'var(--color-border)', flexShrink: 0 }} />}
      <div style={{ textAlign: 'center', flex: 1, minWidth: 0 }}>
        <div style={{
          color: 'var(--color-primary)',
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: isMobile ? '1.15rem' : '1.5rem',
          letterSpacing: '-0.02em',
          lineHeight: 1.2,
        }}>
          <span data-count-to={stat.value}>{stat.value}</span>
        </div>
        <div style={{
          color: 'var(--color-text-muted)',
          fontSize: isMobile ? '0.65rem' : '0.78rem',
          marginTop: 2,
          whiteSpace: 'nowrap',
        }}>
          {stat.label}
        </div>
      </div>
    </>
  )
}
