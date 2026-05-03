import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle, Zap, Search, Globe, TrendingUp } from 'lucide-react'
import { supabase } from '../lib/supabase'
import DomainCard from '../components/DomainCard'
import type { Domain, Problem } from '../types'
import { CREDIT_PACKS } from '../types'

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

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

/* ── Social proof avatars ──────────────────────────────── */
const PROOF_NAMES = ['Arjun', 'Priya', 'Rahul', 'Sneha', 'Vikram']

export default function Landing() {
  const [domains, setDomains] = useState<Domain[]>([])
  const [ticker, setTicker] = useState<Problem[]>([])

  const scrollyWrapperRef = useRef<HTMLDivElement>(null)

  // Fetch logic remains completely untouched
  useEffect(() => {
    supabase
      .from('domains')
      .select('*, problems(count)')
      .order('name')
      .then(({ data }) => {
        if (data) {
          setDomains(data.map((d: Domain & { problems: { count: number }[] }) => ({
            ...d,
            problem_count: d.problems?.[0]?.count ?? 0,
          })))
        }
      })

    supabase
      .from('problems')
      .select('id, title, difficulty, domain:domains(name, icon)')
      .eq('is_approved', true)
      .order('created_at', { ascending: false })
      .limit(20)
      .then(({ data }) => { if (data) setTicker(data as unknown as Problem[]) })
  }, [])

  // GSAP Scrollytelling Animation Timeline
  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: scrollyWrapperRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.5,
        }
      })

      // ACT 1: The Problem (0% to 30%)
      tl.to('.act1-pulse', { opacity: 0.15, duration: 1 })
        .to('.act1-line1', { opacity: 1, duration: 2 }, "<")
        .to('.act1-line2-wrapper', { width: '100%', duration: 3, ease: "power1.inOut" })
        .to('.act1', { opacity: 0, y: -50, duration: 2 }) // End Act 1

      // ACT 2: The Solution (30% to 70%)
      tl.to('.act2', { opacity: 1, y: 0, duration: 2 })
        .to('.act2-label', { opacity: 1, x: 0, duration: 2 }, "<")
        .to('.act2-card1', { opacity: 1, y: 0, duration: 2 }, "<")
        // Card 2 slides in, Card 1 stacks back
        .to('.act2-card1', { scale: 0.95, y: -15, duration: 2 })
        .to('.act2-card2', { opacity: 1, y: 0, duration: 2 }, "<")
        // Card 3 slides in, Cards 1 & 2 stack further back
        .to('.act2-card1', { scale: 0.90, y: -30, duration: 2 })
        .to('.act2-card2', { scale: 0.95, y: -15, duration: 2 }, "<")
        .to('.act2-card3', { opacity: 1, y: 0, duration: 2 }, "<")
        .to('.act2', { opacity: 0, y: -50, duration: 2 }) // End Act 2

      // ACT 3: The CTA (70% to 100%)
      tl.to('.act3', { opacity: 1, y: 0, duration: 2 })
        .to('.act3-bg', { opacity: 1, duration: 2 }, "<")
        .to('.act3-text', { opacity: 1, duration: 2 })
        .to('.act3-logo', { opacity: 1, scale: 1, duration: 2 })
        .to('.act3-cta', { opacity: 1, scale: 1, duration: 2 })

    }, scrollyWrapperRef)

    return () => ctx.revert()
  }, [])

  const steps = [
    {
      icon: <Search size={22} />,
      title: 'Browse Real Problems',
      desc: 'Explore verified problem statements across 9 domains, each scored by AI for quality and feasibility.',
    },
    {
      icon: <Zap size={22} />,
      title: 'Unlock & Validate',
      desc: 'Use credits to unlock full problem details. AI scores tell you which problems are worth solving.',
    },
    {
      icon: <Globe size={22} />,
      title: 'Build & Launch',
      desc: 'Get AI-generated build plans with tech stacks, timelines, and MVP roadmaps to start shipping.',
    },
  ]

  return (
    <div 
      className="page-enter bg-[#0a0a0a]"
      // Strict Dark Mode Enforcement: Override all global CSS variables for this page exclusively
      style={{
        '--color-surface': '#111111',
        '--color-border': '#222222',
        '--color-text': '#FFFFFF',
        '--color-text-muted': '#A1A1AA',
        '--color-text-faint': '#6B7280',
        '--color-primary': '#00BFA6',
        '--color-success': '#00BFA6',
        color: '#FFFFFF'
      } as React.CSSProperties}
    >

      {/* ── Scrollytelling Hero Wrapper (The 3 Acts) ───────────────────── */}
      <div ref={scrollyWrapperRef} className="relative w-full h-[300vh] md:h-[500vh] bg-[#0a0a0a]">
        <div className="sticky top-0 w-full h-screen overflow-hidden flex flex-col items-center justify-center">
          
          {/* Subtle Grid Background */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px]"></div>

          {/* ACT 1 */}
          <div className="act1 absolute inset-0 flex flex-col items-center justify-center z-10">
            {/* Deep teal pulse glow */}
            <div className="act1-pulse absolute bg-[#00BFA6] w-[200px] h-[200px] md:w-[400px] md:h-[400px] rounded-full blur-[100px] md:blur-[150px] opacity-0 pointer-events-none"></div>
            
            <h1 className="act1-line1 text-2xl md:text-5xl font-bold text-white opacity-0 text-center tracking-tight px-4">
              Every builder faces the same question.
            </h1>
            
            <div className="mt-4 md:mt-6 flex justify-center w-full px-4">
              <div className="act1-line2-wrapper w-0 overflow-hidden border-r-[3px] border-[#00BFA6] whitespace-nowrap">
                <span className="text-[#A1A1AA] text-xl md:text-4xl font-medium inline-block pr-1 tracking-tight">
                  What should I build?
                </span>
              </div>
            </div>
          </div>

          {/* ACT 2 */}
          <div className="act2 absolute inset-0 flex flex-col md:flex-row items-center justify-center z-20 px-6 max-w-5xl mx-auto gap-10 md:gap-20 opacity-0 translate-y-10 w-full">
            
            {/* Left Label */}
            <div className="act2-label text-center md:text-left md:w-1/2 w-full opacity-0 -translate-x-10 mt-10 md:mt-0">
              <h2 className="text-2xl md:text-5xl font-bold text-white leading-tight md:leading-[1.15] tracking-tight">
                100+ real problems.<br />
                <span className="text-[#00BFA6]">9 domains.</span><br />
                AI-validated.
              </h2>
            </div>
            
            {/* Cards Stack */}
            <div className="relative w-full max-w-sm md:w-1/2 h-[140px] md:h-[160px] flex justify-center items-center">
              {/* Card 1 */}
              <div className="act2-card1 absolute inset-0 bg-[#111] border border-[#00BFA6]/40 shadow-[0_0_20px_rgba(0,191,166,0.1)] rounded-2xl p-6 opacity-0 translate-y-16 flex flex-col justify-center">
                <div className="text-[#F5C842] text-[0.7rem] md:text-xs font-bold uppercase tracking-widest mb-2 md:mb-3">Fintech</div>
                <div className="text-white text-base md:text-lg font-medium leading-snug">Cross-border payment delays for freelance developers.</div>
              </div>
              {/* Card 2 */}
              <div className="act2-card2 absolute inset-0 bg-[#111] border border-[#00BFA6]/40 shadow-[0_0_20px_rgba(0,191,166,0.1)] rounded-2xl p-6 opacity-0 translate-y-16 flex flex-col justify-center">
                <div className="text-[#F5C842] text-[0.7rem] md:text-xs font-bold uppercase tracking-widest mb-2 md:mb-3">EduTech</div>
                <div className="text-white text-base md:text-lg font-medium leading-snug">No standardized vernacular tech curriculum for rural youth.</div>
              </div>
              {/* Card 3 */}
              <div className="act2-card3 absolute inset-0 bg-[#111] border border-[#00BFA6]/40 shadow-[0_0_20px_rgba(0,191,166,0.1)] rounded-2xl p-6 opacity-0 translate-y-16 flex flex-col justify-center">
                <div className="text-[#F5C842] text-[0.7rem] md:text-xs font-bold uppercase tracking-widest mb-2 md:mb-3">GovTech</div>
                <div className="text-white text-base md:text-lg font-medium leading-snug">Complex municipal grievance tracking across disjointed portals.</div>
              </div>
            </div>
          </div>

          {/* ACT 3 */}
          <div className="act3 absolute inset-0 flex flex-col items-center justify-center z-30 opacity-0 translate-y-10 w-full px-4">
            {/* Radial Gold Gradient */}
            <div className="act3-bg absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(245,200,66,0.08)_0%,transparent_60%)] opacity-0 pointer-events-none"></div>
            
            <div className="relative z-10 flex flex-col items-center text-center">
              <h2 className="act3-text text-3xl md:text-5xl font-bold text-white mb-8 md:mb-10 opacity-0 tracking-tight">
                Stop guessing. <span className="text-[#A1A1AA]">Start building.</span>
              </h2>
              
              {/* Logo Mark */}
              <div className="act3-logo mb-10 md:mb-12 w-16 h-16 md:w-20 md:h-20 bg-[#111] border border-[#00BFA6]/50 rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(0,191,166,0.2)] opacity-0 scale-75">
                <Zap size={32} className="text-[#00BFA6]" />
              </div>
              
              {/* CTA Button */}
              <Link 
                to="/problems" 
                className="act3-cta group relative inline-flex items-center justify-center min-h-[48px] px-8 py-4 bg-[#111] border border-[#00BFA6] text-[#00BFA6] text-base md:text-lg font-bold rounded-full overflow-hidden transition-all active:scale-95 opacity-0 scale-90"
              >
                <span className="relative z-10 flex items-center gap-2">
                  Explore Problems <ArrowRight size={20} className="group-active:translate-x-1 transition-transform" />
                </span>
                {/* Golden Underline Animation */}
                <div className="absolute bottom-0 left-0 h-[3px] bg-[#F5C842] w-0 group-hover:w-full transition-all duration-300 ease-out"></div>
              </Link>
            </div>
          </div>

        </div>
      </div>

      {/* ── Page Content Resumes Here (Forced Dark Mode via CSS Vars above) ── */}
      <div className="relative z-10 bg-[#0a0a0a]">
        
        {/* Ticker */}
        {ticker.length > 0 && (
          <div style={{
            background: 'rgba(0,191,166,0.05)',
            borderBottom: '1px solid rgba(0,191,166,0.1)',
            padding: '0.55rem 0',
            overflow: 'hidden',
          }}>
            <div className="ticker-inner">
              {ticker.map((p, i) => (
                <span key={`a-${p.id}-${i}`} style={{
                  display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                  padding: '0 2rem', fontSize: 'var(--text-xs)',
                  color: 'var(--color-text-muted)', whiteSpace: 'nowrap',
                }}>
                  <span style={{ color: 'var(--color-primary)', fontSize: '0.5rem' }}>●</span>
                  {(p as unknown as { domain: { icon: string } }).domain?.icon} {p.title}
                  <span className={`badge badge-${p.difficulty?.toLowerCase()}`} style={{ fontSize: '0.63rem', padding: '0.1rem 0.4rem', borderColor: '#333', color: '#fff' }}>
                    {p.difficulty}
                  </span>
                </span>
              ))}
              {ticker.map((p, i) => (
                <span key={`b-${p.id}-${i}`} aria-hidden="true" style={{
                  display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                  padding: '0 2rem', fontSize: 'var(--text-xs)',
                  color: 'var(--color-text-muted)', whiteSpace: 'nowrap',
                }}>
                  <span style={{ color: 'var(--color-primary)', fontSize: '0.5rem' }}>●</span>
                  {(p as unknown as { domain: { icon: string } }).domain?.icon} {p.title}
                  <span className={`badge badge-${p.difficulty?.toLowerCase()}`} style={{ fontSize: '0.63rem', padding: '0.1rem 0.4rem', borderColor: '#333', color: '#fff' }}>
                    {p.difficulty}
                  </span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Domains */}
        <section style={{ padding: 'clamp(3rem, 6vw, 5rem) 0' }}>
          <div className="container-wide">
            <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
              <h2 style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'var(--text-xl)', fontWeight: 800,
                letterSpacing: '-0.02em', marginBottom: '0.5rem',
                color: '#fff'
              }}>
                Explore by Domain
              </h2>
              <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
                Problems from every sector of the Indian market
              </p>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(min(200px, 100%), 1fr))',
              gap: '1rem',
            }}>
              {domains.length === 0
                ? Array.from({ length: 9 }).map((_, i) => (
                    <div key={i} className="card" style={{ padding: '1.25rem', height: 160, background: '#111', borderColor: '#222' }}>
                      <div className="skeleton" style={{ height: '1.75rem', width: '2rem', marginBottom: '0.5rem', borderRadius: 'var(--radius-sm)', background: '#222' }} />
                      <div className="skeleton" style={{ height: '1rem', width: '70%', marginBottom: '0.5rem', background: '#222' }} />
                      <div className="skeleton" style={{ height: '0.875rem', width: '90%', background: '#222' }} />
                    </div>
                  ))
                : domains.map((d, i) => (
                    <DomainCard
                      key={d.id}
                      domain={d}
                      imageId={DOMAIN_IMAGES[d.slug] || DOMAIN_IMAGES[d.name?.toLowerCase()] || undefined}
                      className={`stagger-${Math.min(i + 1, 4)}`}
                    />
                  ))
              }
            </div>
          </div>
        </section>

        {/* How it works */}
        <section style={{ padding: 'clamp(3rem, 6vw, 5rem) 0', background: '#0f0f0f', borderTop: '1px solid #222', borderBottom: '1px solid #222' }}>
          <div className="container">
            <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
              <h2 style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'var(--text-xl)', fontWeight: 800,
                letterSpacing: '-0.02em', marginBottom: '0.5rem',
                color: '#fff'
              }}>
                How It Works
              </h2>
              <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
                From problem to product in 3 steps
              </p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))', gap: '1.5rem' }}>
              {steps.map((step, i) => (
                <div
                  key={i}
                  className="card card-interactive"
                  style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '0.875rem', background: '#111', borderColor: '#222' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{
                      width: 44, height: 44, borderRadius: 'var(--radius-md)',
                      background: 'rgba(0,191,166,0.1)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: 'var(--color-primary)', flexShrink: 0,
                    }}>
                      {step.icon}
                    </div>
                    <span style={{
                      fontSize: '0.65rem', fontWeight: 700,
                      color: 'var(--color-text-faint)',
                      letterSpacing: '0.1em', textTransform: 'uppercase',
                    }}>
                      Step {i + 1}
                    </span>
                  </div>
                  <h3 style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'var(--text-base)', fontWeight: 700,
                    color: '#fff'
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

        {/* Pricing */}
        <section style={{ padding: 'clamp(3rem, 6vw, 5rem) 0' }}>
          <div className="container">
            <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
              <h2 style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'var(--text-xl)', fontWeight: 800,
                letterSpacing: '-0.02em', marginBottom: '0.5rem',
                color: '#fff'
              }}>
                Credit Packs
              </h2>
              <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
                One-time purchase. No subscriptions. Ever.
              </p>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))',
              gap: '1.25rem',
              maxWidth: 860, margin: '0 auto',
            }}>
              {CREDIT_PACKS.map(pack => (
                <div
                  key={pack.id}
                  className={`card ${pack.popular ? 'card-glow' : 'card-interactive'}`}
                  style={{
                    padding: '1.875rem',
                    position: 'relative',
                    background: '#111',
                    border: pack.popular ? '2px solid var(--color-primary)' : '1px solid #222',
                    transition: 'all var(--transition-base)',
                  }}
                >
                  {pack.popular && (
                    <div style={{
                      position: 'absolute', top: -13, left: '50%', transform: 'translateX(-50%)',
                      background: 'linear-gradient(90deg, #00BFA6, #38bdf8)',
                      color: '#0a0a0a', fontSize: '0.65rem', fontWeight: 700,
                      padding: '0.22rem 0.875rem',
                      borderRadius: '9999px', letterSpacing: '0.06em',
                      whiteSpace: 'nowrap', boxShadow: '0 2px 8px rgba(0,191,166,0.35)',
                    }}>
                      MOST POPULAR
                    </div>
                  )}

                  {/* Pack icon + name */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1rem' }}>
                    <span style={{ fontSize: '1.5rem' }}>{PACK_ICONS[pack.id]}</span>
                    <h3 style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 'var(--text-base)', fontWeight: 700, color: '#fff'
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
                      <CheckCircle size={13} style={{ color: 'var(--color-primary)', flexShrink: 0 }} />
                      {feat}
                    </div>
                  ))}

                  <Link
                    to="/auth"
                    className={`btn ${pack.popular ? 'bg-[#00BFA6] text-[#0a0a0a] hover:bg-[#00a892]' : 'bg-[#222] text-white hover:bg-[#333]'}`}
                    style={{ width: '100%', marginTop: '1.25rem', justifyContent: 'center', minHeight: '48px', display: 'flex', alignItems: 'center', borderRadius: '0.5rem', fontWeight: 600, transition: 'background 0.2s' }}
                  >
                    Get Started
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}