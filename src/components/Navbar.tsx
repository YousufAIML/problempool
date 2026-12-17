import { Link, useLocation } from 'react-router-dom'
import { Sun, Moon, Zap, LogOut, User, LayoutGrid, Send, Shield } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../lib/auth'
import { useTheme } from '../lib/theme'
import { SHOW_BILLING_UI } from '../config/features'
import { gsap, useGsap } from '../lib/animations'

/* ── Admin emails — add yours here ───────────────────────── */
const ADMIN_EMAILS = [
  'mohammedyousuf8505@gmail.com',
  // add more admin emails as needed
]



export default function Navbar() {
  const { user, credits, signOut } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navRef = useGsap<HTMLElement>((scope) => {
    gsap.from(scope, {
      y: -18,
      opacity: 0,
      duration: 0.55,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    })
  }, [])

  const isAdmin = user?.email ? ADMIN_EMAILS.includes(user.email) : false
  const isLowCredits = credits < 20
  const isActive = (href: string) => location.pathname === href || location.pathname.startsWith(href + '/')

  const displayName = user?.user_metadata?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || ''

  return (
    <>
      <nav
        ref={navRef}
        className="navbar-glass"
        style={{
          position: 'sticky', top: 0, zIndex: 100,
          height: 'var(--navbar-height)',
        }}
      >
        <div className="container-wide" style={{ height: '100%', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>

          {/* ── Logo ─────────────────────────────────────────── */}
          <Link
            to="/"
            style={{
              display: 'flex', alignItems: 'center', gap: '0.55rem',
              textDecoration: 'none', color: 'var(--color-text)', flexShrink: 0,
            }}
          >
            <img
              src="/logo-512.svg"
              alt="ProblemPool"
              style={{
                width: 32, height: 32, borderRadius: 9,
                boxShadow: '0 0 0 1px rgba(34,211,238,0.18), 0 6px 18px rgba(34,211,238,0.16)',
              }}
            />
            <span style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: '1.08rem',
              letterSpacing: '-0.03em',
              background: 'linear-gradient(120deg, var(--color-text) 38%, var(--color-primary) 78%, #6366F1)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              ProblemPool
            </span>
          </Link>

          {/* ── Desktop nav links ─────────────────────────── */}
          <div
            className="desktop-only"
            style={{ display: 'flex', gap: '0.125rem', marginLeft: '1.25rem', flex: 1 }}
          >
            {[
              { href: '/problems', label: 'Browse' },
              { href: '/submit',   label: 'Submit' },
            ].map(link => (
              <Link
                key={link.href}
                to={link.href}
                className={`nav-link ${isActive(link.href) ? 'nav-link-active' : ''}`}
              >
                {link.label}
              </Link>
            ))}

            {/* Admin link — only visible to admins */}
            {isAdmin && (
              <Link
                to="/admin"
                className={`nav-link ${isActive('/admin') ? 'nav-link-active' : ''}`}
                style={isActive('/admin') ? { color: '#A5B4FC', background: 'rgba(99,102,241,0.12)' } : undefined}
              >
                <Shield size={14} />
                Admin
              </Link>
            )}
          </div>

          {/* ── Right side actions ────────────────────────── */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginLeft: 'auto' }}>

            {/* Admin badge (desktop) */}
            {isAdmin && (
              <span className="admin-badge desktop-only">
                <Shield size={9} />
                Admin
              </span>
            )}

            {/* Credits chip */}
            {SHOW_BILLING_UI && user && (
              <Link to="/profile" style={{ textDecoration: 'none' }}>
                <div
                  className={isLowCredits ? 'credits-chip-low' : ''}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '0.35rem',
                    padding: '0.3rem 0.75rem',
                    background: isLowCredits ? 'rgba(248,113,113,0.1)' : 'rgba(34,211,238,0.10)',
                    border: `1px solid ${isLowCredits ? 'rgba(248,113,113,0.28)' : 'rgba(34,211,238,0.24)'}`,
                    borderRadius: 'var(--radius-full)',
                    fontSize: 'var(--text-xs)',
                    fontWeight: 700,
                    color: isLowCredits ? 'var(--color-error)' : 'var(--color-primary)',
                    transition: 'all var(--transition-fast)',
                    cursor: 'pointer',
                  }}
                >
                  <Zap size={11} fill="currentColor" />
                  {credits}
                </div>
              </Link>
            )}

            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="btn btn-ghost"
              style={{
                padding: '0.45rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                background: 'var(--color-surface-2)',
              }}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${theme === 'dark' ? 'Paper Blue (light)' : 'Electric Ink (dark)'} mode`}
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            {/* Desktop user actions */}
            <div className="desktop-only" style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
              {user ? (
                <>
                  <Link
                    to="/profile"
                    className="btn btn-ghost btn-sm"
                    style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                  >
                    {/* Avatar circle with initials */}
                    <div className="avatar-gradient" style={{ width: 24, height: 24, fontSize: '0.6rem' }}>
                      {displayName.charAt(0).toUpperCase()}
                    </div>
                    <span style={{ maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {displayName}
                    </span>
                  </Link>
                  <button onClick={signOut} className="btn btn-ghost btn-sm" aria-label="Sign out">
                    <LogOut size={14} />
                  </button>
                </>
              ) : (
                <Link to="/auth" className="btn btn-primary btn-sm">Sign In</Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* ── Mobile Bottom Navigation ───────────────────────────── */}
      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        <Link
          to="/problems"
          className={`mobile-nav-item ${isActive('/problems') ? 'active' : ''}`}
        >
          <LayoutGrid size={22} />
          Browse
        </Link>

        <Link
          to="/submit"
          className={`mobile-nav-item ${isActive('/submit') ? 'active' : ''}`}
        >
          <Send size={22} />
          Submit
        </Link>

        <Link
          to="/profile"
          className={`mobile-nav-item ${isActive('/profile') ? 'active' : ''}`}
        >
          {user ? (
            <div className="avatar-gradient" style={{ width: 24, height: 24, fontSize: '0.65rem' }}>
              {displayName ? displayName.charAt(0).toUpperCase() : <User size={13} />}
            </div>
          ) : (
            <User size={22} />
          )}
          {user ? displayName.charAt(0).toUpperCase() + displayName.slice(1, 7) : 'Sign In'}
        </Link>

        {/* Admin shortcut on mobile */}
        {isAdmin && (
          <Link
            to="/admin"
            className={`mobile-nav-item ${isActive('/admin') ? 'active' : ''}`}
            style={{ color: isActive('/admin') ? '#8B5CF6' : undefined }}
          >
            <Shield size={22} />
            Admin
          </Link>
        )}
      </nav>
    </>
  )
}
