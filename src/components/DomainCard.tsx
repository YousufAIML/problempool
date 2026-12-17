import { Link } from 'react-router-dom'
import type { Domain } from '../types'

interface DomainCardProps {
  domain: Domain
  imageId?: string
  className?: string
}

export default function DomainCard({ domain, imageId, className = '' }: DomainCardProps) {
  const hasImage = Boolean(imageId)

  if (hasImage) {
    return (
      <Link
        to={`/problems?domain=${domain.slug}`}
        data-domain-card
        className={`domain-card-img-wrap ${className}`}
        style={{
          display: 'block',
          position: 'relative',
          height: 160,
          borderRadius: 'var(--radius-lg)',
          overflow: 'hidden',
          textDecoration: 'none',
          border: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <img
          src={`https://images.unsplash.com/${imageId}?w=400&q=75&auto=format`}
          alt={domain.name}
          loading="lazy"
          className="domain-card-img"
        />
        <div className="domain-card-overlay" />

        {/* Content over image */}
        <div style={{
          position: 'absolute', inset: 0, zIndex: 2,
          padding: '1rem',
          display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
        }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '0.4rem' }}>
            <div>
              <div style={{ fontSize: '1.375rem', lineHeight: 1, marginBottom: '0.35rem' }}>
                {domain.icon}
              </div>
              <h3 style={{
                color: '#fff', fontFamily: 'var(--font-display)',
                fontWeight: 700, fontSize: '0.92rem',
                textShadow: '0 1px 4px rgba(0,0,0,0.55)',
              }}>
                {domain.name}
              </h3>
            </div>
            {domain.problem_count !== undefined && (
              <span style={{
                background: 'rgba(6,10,19,0.55)',
                backdropFilter: 'blur(8px)',
                WebkitBackdropFilter: 'blur(8px)',
                border: '1px solid rgba(255,255,255,0.16)',
                color: '#E8EEF9',
                fontSize: '0.65rem', fontWeight: 700,
                padding: '0.22rem 0.55rem',
                borderRadius: '9999px',
                letterSpacing: '0.02em',
                whiteSpace: 'nowrap',
              }}>
                {domain.problem_count} problems
              </span>
            )}
          </div>
        </div>
      </Link>
    )
  }

  /* Fallback: text card (no image) */
  return (
    <Link
      to={`/problems?domain=${domain.slug}`}
      data-domain-card
      className={`card card-interactive ${className}`}
      style={{
        padding: '1.25rem',
        textDecoration: 'none',
        display: 'flex', flexDirection: 'column', gap: '0.5rem',
        minHeight: 140,
      }}
    >
      <div style={{ fontSize: '1.75rem', lineHeight: 1 }}>{domain.icon}</div>
      <div>
        <h3 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'var(--text-sm)', fontWeight: 700,
          marginBottom: '0.2rem', color: 'var(--color-text)',
        }}>
          {domain.name}
        </h3>
        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>
          {domain.description}
        </p>
      </div>
      {domain.problem_count !== undefined && (
        <span style={{ marginTop: 'auto', fontSize: '0.68rem', color: 'var(--color-text-faint)', fontWeight: 600 }}>
          {domain.problem_count} problems
        </span>
      )}
    </Link>
  )
}
