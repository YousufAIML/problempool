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
      className="page-enter"
      // Strict Dark Mode Enforcement: Override global variables safely
      style={{
        backgroundColor: '#0a0a0a',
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

      {/* ── Scrollytelling Styles (Bulletproof injected CSS) ──────────────── */}
      <style>{`
        .scrolly-hero-wrapper {
          position: relative;
          width: 100%;
          height: 300vh;
          background-color: #0a0a0a;
        }
        @media (min-width: 768px) {
          .scrolly-hero-wrapper { height: 500vh; }
        }
        .scrolly-hero-sticky {
          position: sticky;
          top: 0;
          width: 100%;
          height: 100vh;
          overflow: hidden;
        }
        .hero-bg-grid {
          position: absolute;
          inset: 0;
          background-image: linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
          background-size: 40px 40px;
          z-index: 0;
        }
        .act-container {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 0 1.5rem;
        }

        /* Initial Animation States */
        .act1 { opacity: 1; transform: translateY(0); z-index: 10; }
        .act1-pulse { opacity: 0; }
        .act1-line1 { opacity: 0; }
        .act1-line2-wrapper { width: 0; }

        .act2 { opacity: 0; transform: translateY(40px); z-index: 20; }
        .act2-label { opacity: 0; transform: translateX(-40px); }
        .act2-card1 { opacity: 0; transform: translateY(60px); z-index: 3; }
        .act2-card2 { opacity: 0; transform: translateY(60px); z-index: 2; }
        .act2-card3 { opacity: 0; transform: translateY(60px); z-index: 1; }

        .act3 { opacity: 0; transform: translateY(40px); z-index: 30; }
        .act3-bg { opacity: 0; }
        .act3-text { opacity: 0; }
        .act3-logo { opacity: 0; transform: scale(0.75); }
        .act3-cta { opacity: 0; transform: scale(0.9); }

        /* Act 2 Layout */
        .act2-flex-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 2.5rem;
          width: 100%;
          max-width: 1000px;
        }
        @media (min-width: 768px) {
          .act2-flex-container { flex-direction: row; gap: 4rem; }
        }
        .act2-label-col { flex: 1; width: 100%; text-align: center; }
        @media (min-width: 768px) { .act2-label-col { text-align: left; } }
        .act2-cards-col { flex: 1; width: 100%; max-width: 400px; height: 160px; position: relative; display: flex; align-items: center; justify-content: center; }

        /* Shared Card Styles */
        .act2-card-abs {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          background: #111;
          border: 1px solid rgba(0, 191, 166, 0.4);
          border-radius: 1rem;
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          justify-content: center;
          box-shadow: 0 0 20px rgba(0, 191, 166, 0.1);
        }

        /* CTA Button */
        .scrolly-cta-button {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          min-height: 48px;
          padding: 0 2rem;
          background: #111;
          border: 1px solid #00BFA6;
          color: #00BFA6;
          font-size: 1.125rem;
          font-weight: 700;
          border-radius: 9999px;
          text-decoration: none;
          position: relative;
          overflow: hidden;
          transition: transform 0.1s;
        }
        .scrolly-cta-button:active { transform: scale(0.95); }
        .scrolly-cta-underline {
          position: absolute;
          bottom: 0; left: 0;
          height: 3px;
          background: #F5C842;
          width: 0%;
          transition: width 0.3s ease-out;
        }
        .scrolly-cta-button:hover .scrolly-cta-underline { width: 100%; }
      `}</style>

      {/* ── Scrollytelling Hero Wrapper (The 3 Acts) ───────────────────── */}
      <div ref={scrollyWrapperRef} className="scrolly-hero-wrapper">
        <div className="scrolly-hero-sticky">
          
          <div className="hero-bg-grid" />

          {/* ACT 1 */}
          <div className="act1 act-container">
            {/* Deep teal pulse glow */}
            <div className="act1-pulse" style={{ position: 'absolute', background: '#00BFA6', width: 'clamp(200px, 40vw, 400px)', height: 'clamp(200px, 40vw, 400px)', borderRadius: '50%', filter: 'blur(120px)', pointerEvents: 'none' }} />
            
            <h1 className="act1-line1" style={{ fontSize: 'clamp(1.5rem, 5vw, 3rem)', fontWeight: 800, color: '#fff', textAlign: 'center', position: 'relative', zIndex: 2, margin: 0, letterSpacing: '-0.02em' }}>
              Every builder faces the same question.
            </h1>
            
            <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'center', width: '100%', position: 'relative', zIndex: 2 }}>
              <div className="act1-line2-wrapper" style={{ overflow: 'hidden', borderRight: '3px solid #00BFA6', whiteSpace: 'nowrap' }}>
                <span style={{ color: '#A1A1AA', fontSize: 'clamp(1.25rem, 4vw, 2.25rem)', fontWeight: 500, display: 'inline-block', paddingRight: '4px' }}>
                  What should I build?
                </span>
              </div>
            </div>
          </div>

          {/* ACT 2 */}
          <div className="act2 act-container">
            <div className="act2-flex-container">
              
              {/* Left Label */}
              <div className="act2-label act2-label-col">
                <h2 style={{ fontSize: 'clamp(1.5rem, 4vw, 3rem)', fontWeight: 800, color: '#fff', lineHeight: 1.15, margin: 0, letterSpacing: '-0.02em' }}>
                  100+ real problems.<br />
                  <span style={{ color: '#00BFA6' }}>9 domains.</span><br />
                  AI-validated.
                </h2>
              </div>
              
              {/* Cards Stack */}
              <div className="act2-cards-col">
                {/* Card 1 */}
                <div className="act2-card1 act2-card-abs">
                  <div style={{ color: '#F5C842', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.75rem' }}>Fintech</div>
                  <div style={{ color: '#fff', fontSize: 'clamp(1rem, 2vw, 1.125rem)', fontWeight: 500, lineHeight: 1.4 }}>Cross-border payment delays for freelance developers.</div>
                </div>
                {/* Card 2 */}
                <div className="act2-card2 act2-card-abs">
                  <div style={{ color: '#F5C842', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.75rem' }}>EduTech</div>
                  <div style={{ color: '#fff', fontSize: 'clamp(1rem, 2vw, 1.125rem)', fontWeight: 500, lineHeight: 1.4 }}>No standardized vernacular tech curriculum for rural youth.</div>
                </div>
                {/* Card 3 */}
                <div className="act2-card3 act2-card-abs">
                  <div style={{ color: '#F5C842', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.75rem' }}>GovTech</div>
                  <div style={{ color: '#fff', fontSize: 'clamp(1rem, 2vw, 1.125rem)', fontWeight: 500, lineHeight: 1.4 }}>Complex municipal grievance tracking across disjointed portals.</div>
                </div>
              </div>
            </div>
          </div>

          {/* ACT 3 */}
          <div className="act3 act-container">
            {/* Radial Gold Gradient */}
            <div className="act3-bg" style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at center, rgba(245,200,66,0.08) 0%, transparent 60%)', pointerEvents: 'none' }} />
            
            <h2 className="act3-text" style={{ fontSize: 'clamp(1.875rem, 5vw, 3rem)', fontWeight: 800, color: '#fff', marginBottom: '2.5rem', textAlign: 'center', letterSpacing: '-0.02em', zIndex: 2 }}>
              Stop guessing. <span style={{ color: '#A1A1AA' }}>Start building.</span>
            </h2>
            
            {/* Logo Mark */}
            <div className="act3-logo" style={{ marginBottom: '3rem', width: 'clamp(4rem, 10vw, 5rem)', height: 'clamp(4rem, 10vw, 5rem)', background: '#111', border: '1px solid rgba(0,191,166,0.5)', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 30px rgba(0,191,166,0.2)', zIndex: 2 }}>
              <Zap size={32} color="#00BFA6" />
            </div>
            
            {/* CTA Button */}
            <Link to="/problems" className="act3-cta scrolly-cta-button" style={{ zIndex: 2 }}>
              <span style={{ position: 'relative', zIndex: 10, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                Explore Problems <ArrowRight size={20} />
              </span>
              <div className="scrolly-cta-underline" />
            </Link>
          </div>

        </div>
      </div>

      {/* ── Page Content Resumes Here ───────────────────────────────────── */}
      <div style={{ position: 'relative', zIndex: 10, background: '#0a0a0a' }}>
        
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
                    border: pack.popular ? '2px solid #00BFA6' : '1px solid #222',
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
                    color: '#00BFA6',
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
                      <CheckCircle size={13} style={{ color: '#00BFA6', flexShrink: 0 }} />
                      {feat}
                    </div>
                  ))}

                  <Link
                    to="/auth"
                    style={{ 
                      width: '100%', marginTop: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', 
                      minHeight: '48px', borderRadius: '0.5rem', fontWeight: 600, transition: 'background 0.2s', textDecoration: 'none',
                      background: pack.popular ? '#00BFA6' : '#222',
                      color: pack.popular ? '#0a0a0a' : '#fff'
                    }}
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