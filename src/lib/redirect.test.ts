import { describe, expect, it } from 'vitest'
import { DEFAULT_AUTH_REDIRECT, sanitizeRedirect } from './redirect'

describe('sanitizeRedirect', () => {
  it('keeps safe internal paths including query and hash', () => {
    expect(sanitizeRedirect('/problems/abc-123')).toBe('/problems/abc-123')
    expect(sanitizeRedirect('/problems?q=health#top')).toBe('/problems?q=health#top')
  })

  it('falls back for empty or non-absolute input', () => {
    expect(sanitizeRedirect(null)).toBe(DEFAULT_AUTH_REDIRECT)
    expect(sanitizeRedirect(undefined)).toBe(DEFAULT_AUTH_REDIRECT)
    expect(sanitizeRedirect('')).toBe(DEFAULT_AUTH_REDIRECT)
    expect(sanitizeRedirect('problems/abc')).toBe(DEFAULT_AUTH_REDIRECT)
  })

  it.each([
    'https://evil.example/phish',
    '//evil.example/phish',
    '/\\evil.example/phish',
    'javascript:alert(1)',
    '/%2F%2Fevil.example',
    '/problems\r\nX-Test: 1',
    '/auth',
    '/auth?redirect=/problems',
  ])('rejects unsafe or loop target %j', (raw) => {
    expect(sanitizeRedirect(raw)).toBe(DEFAULT_AUTH_REDIRECT)
  })

  it('supports a custom fallback', () => {
    expect(sanitizeRedirect('https://evil.example', '/custom')).toBe('/custom')
  })
})
