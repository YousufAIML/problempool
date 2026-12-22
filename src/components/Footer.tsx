import { Link } from 'react-router-dom'
import { Github } from 'lucide-react'

export default function Footer() {
  return (
    <footer style={{
      borderTop: '1px solid var(--color-border)',
      background: 'var(--color-surface)',
      padding: '2rem 0',
      marginTop: '4rem',
    }}>
      <div className="container" style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <svg width="24" height="24" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id="pp-footer-grad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
                <stop stopColor="#22D3EE" />
                <stop offset="0.55" stopColor="#6366F1" />
                <stop offset="1" stopColor="#8B5CF6" />
              </linearGradient>
            </defs>
            <rect width="32" height="32" rx="8" fill="#0C1322" />
            <rect x="0.75" y="0.75" width="30.5" height="30.5" rx="7.25" stroke="#1E2D47" strokeWidth="1.5" />
            <circle cx="16" cy="14" r="6" stroke="url(#pp-footer-grad)" strokeWidth="2.5" />
            <circle cx="16" cy="14" r="2" fill="#E8EEF9" />
            <path d="M16 20v5" stroke="#E8EEF9" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <span style={{ fontWeight: 700, fontSize: 'var(--text-sm)', fontFamily: 'var(--font-display)' }}>ProblemPool</span>
          <span style={{ color: 'var(--color-text-faint)', fontSize: 'var(--text-xs)' }}>© {new Date().getFullYear()}</span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem 1.5rem' }}>
          {[
            { href: '/problems', label: 'Browse' },
            { href: '/submit',   label: 'Submit' },
            { href: '/auth',     label: 'Sign In' },
            { href: '/privacy',  label: 'Privacy Policy' },
            { href: '/terms',    label: 'Terms of Service' },
          ].map(l => (
            <Link key={l.href} to={l.href} style={{ color: 'var(--color-text-muted)', textDecoration: 'none', fontSize: 'var(--text-sm)', transition: 'color var(--transition-fast)' }}
              onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-text)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-muted)')}
            >{l.label}</Link>
          ))}
          <a
            href="https://github.com/YousufAIML/problempool"
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--color-text-muted)', textDecoration: 'none', fontSize: 'var(--text-sm)', transition: 'color var(--transition-fast)' }}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-text)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-muted)')}
          >
            <Github size={14} /> GitHub
          </a>
        </div>
      </div>
    </footer>
  )
}
