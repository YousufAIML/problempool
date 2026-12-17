import { Link } from 'react-router-dom'
import { Lock, Star, Heart, Unlock } from 'lucide-react'
import type { Problem } from '../types'
import { useAuth } from '../lib/auth'
import { FREE_ACCESS_MODE } from '../config/features'

interface ProblemCardProps {
  problem: Problem
  onUnlock?: (id: string) => void
  unlocking?: boolean
}

export default function ProblemCard({ problem, onUnlock, unlocking }: ProblemCardProps) {
  const { user } = useAuth()
  const isLocked = !FREE_ACCESS_MODE && !!user && !problem.is_unlocked
  const notLoggedIn = !FREE_ACCESS_MODE && !user

  return (
    <article className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem' }}>
        <Link to={`/problems/${problem.id}`} style={{ textDecoration: 'none', flex: 1 }}>
          <h3 style={{
              fontSize: 'var(--text-sm)',
              fontWeight: 700,
              color: 'var(--color-text)',
              lineHeight: 1.4,
              cursor: 'pointer',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-primary)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text)')}
          >
            {problem.title}
          </h3>
        </Link>
        {!FREE_ACCESS_MODE && ((isLocked || notLoggedIn)
          ? <Lock size={14} style={{ color: 'var(--color-text-faint)', flexShrink: 0 }} />
          : <Unlock size={14} style={{ color: 'var(--color-success)', flexShrink: 0 }} />)}
      </div>

      {/* Badges */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem', alignItems: 'center' }}>
        {problem.domain && (
          <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>
            {problem.domain.icon} {problem.domain.name}
          </span>
        )}
        <span className={`badge badge-${problem.difficulty.toLowerCase()}`} style={{ fontSize: '0.7rem' }}>
          {problem.difficulty}
        </span>
        <span className="badge badge-neutral" style={{ fontSize: '0.7rem' }}>
          <Star size={10} /> {problem.ai_score}/100
        </span>
        {problem.relatable_count !== undefined && problem.relatable_count > 0 && (
          <span className="badge badge-neutral" style={{ fontSize: '0.7rem' }}>
            <Heart size={10} /> {problem.relatable_count}
          </span>
        )}
      </div>

      {/* Career track badges */}
      {problem.problem_career_tracks && problem.problem_career_tracks.length > 0 && (() => {
        const TRACK_LABELS: Record<string, string> = {
          mern: 'MERN Stack',
          data_science: 'Data Science',
          data_engineering: 'Data Engineering',
          data_analysis: 'Data Analysis',
          coding_practice: 'Coding Practice',
          project_based: 'Project Based',
        }
        const visible = problem.problem_career_tracks
          .filter(t => t.track !== 'project_based')
          .slice(0, 2)
        return visible.length > 0 ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '4px' }}>
            {visible.map(t => (
              <span key={t.track} className="badge badge-neutral" style={{ fontSize: '0.7rem', padding: '2px 8px' }}>
                {TRACK_LABELS[t.track] ?? t.track}
              </span>
            ))}
          </div>
        ) : null
      })()}

      {/* Description with blur */}
      <div className="watermark-container" style={{ flex: 1, overflow: 'hidden', maxHeight: '7rem', minHeight: '4rem' }}>
        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', lineHeight: 1.6,
          display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
          className={(isLocked || notLoggedIn) ? 'blur-lock' : undefined}>
          {problem.description}
        </p>
      </div>

      {/* Free reading CTA */}
      {FREE_ACCESS_MODE && (
        <Link
          to={`/problems/${problem.id}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
            fontSize: 'var(--text-xs)',
            fontWeight: 600,
            color: 'var(--color-primary)',
            textDecoration: 'none',
            marginTop: '0.25rem',
          }}
        >
          Read Problem →
        </Link>
      )}

      {/* Unlock CTA */}
      {!FREE_ACCESS_MODE && isLocked && onUnlock && (
        <button
          onClick={() => onUnlock(problem.id)}
          disabled={unlocking}
          className="btn btn-primary btn-sm"
          style={{ width: '100%', marginTop: '0.25rem' }}
        >
          {unlocking ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <Unlock size={14} />}
          Unlock — 10 credits
        </button>
      )}
      {!FREE_ACCESS_MODE && notLoggedIn && (
        <Link to="/auth" className="btn btn-secondary btn-sm" style={{ textAlign: 'center', marginTop: '0.25rem' }}>
          <Lock size={14} /> Sign in to unlock
        </Link>
      )}
    </article>
  )
}