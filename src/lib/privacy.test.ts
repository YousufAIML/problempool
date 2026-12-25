import { describe, expect, it } from 'vitest'
import { redactSensitiveData, sanitizeTelemetryText, stripUrlQuery } from './privacy'

describe('sanitizeTelemetryText', () => {
  it('redacts emails, tokens, and URL query strings from free text', () => {
    const jwt = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTYifQ.signaturepart'
    expect(
      sanitizeTelemetryText(
        `Sign-in failed for person@example.com using Bearer abcdef123456 and ${jwt} at https://problempool.tech/auth?code=secret#frag`,
      ),
    ).toBe(
      'Sign-in failed for [email] using Bearer [redacted] and [token] at https://problempool.tech/auth',
    )
  })
})

describe('stripUrlQuery', () => {
  it('removes query strings and fragments from absolute URLs', () => {
    expect(stripUrlQuery('https://problempool.tech/problems?q=secret#top')).toBe(
      'https://problempool.tech/problems',
    )
  })

  it('removes query strings from relative URLs', () => {
    expect(stripUrlQuery('/auth?code=abc123#callback')).toBe('https://problempool.tech/auth')
  })

  it('rejects non-http protocols', () => {
    expect(stripUrlQuery('javascript:alert(1)')).toBe('[url]')
  })

  it('handles empty and malformed values safely', () => {
    expect(stripUrlQuery('')).toBe('/')
    expect(stripUrlQuery('http://[bad')).toBe('/')
  })
})

describe('redactSensitiveData', () => {
  it('redacts sensitive keys and URL queries recursively', () => {
    const input = {
      url: 'https://example.supabase.co/auth/v1/callback?code=abc&state=xyz',
      nested: {
        authorization: 'Bearer secret',
        email: 'person@example.com',
        note: 'clicked https://problempool.tech/problems?q=private',
      },
      list: [{ access_token: 'tok_123' }, 'safe'],
    }

    const output = redactSensitiveData(input) as Record<string, any>

    expect(output.url).toBe('https://example.supabase.co/auth/v1/callback')
    expect(output.nested.authorization).toBe('[redacted]')
    expect(output.nested.email).toBe('[redacted]')
    expect(output.nested.note).toBe('clicked https://problempool.tech/problems')
    expect(output.list[0].access_token).toBe('[redacted]')
    expect(output.list[1]).toBe('safe')
  })

  it('removes url query and fragment breadcrumb keys', () => {
    const output = redactSensitiveData({
      'url.query': 'q=secret',
      'url.fragment': '#frag',
      url: '/problems?q=secret',
    }) as Record<string, unknown>

    expect(output).toEqual({
      'url.query': '[redacted]',
      'url.fragment': '[redacted]',
      url: 'https://problempool.tech/problems',
    })
  })

  it('bounds large arrays, objects, depth and string length', () => {
    const long = 'x'.repeat(900)
    const output = redactSensitiveData({
      long,
      deep: { a: { b: { c: { d: { e: { f: 'too deep' } } } } } },
      list: Array.from({ length: 60 }, (_, i) => i),
    }) as Record<string, any>

    expect(output.long.length).toBe(501)
    expect(output.deep.a.b.c.d).toBe('[truncated]')
    expect(output.list).toHaveLength(30)
  })
})
