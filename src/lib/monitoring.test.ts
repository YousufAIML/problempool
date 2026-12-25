import { describe, expect, it } from 'vitest'
import { beforeSend, sanitizeBreadcrumb, shouldInitErrorMonitoring } from './monitoring'
import type { Breadcrumb, ErrorEvent } from '@sentry/react'

describe('shouldInitErrorMonitoring', () => {
  it('requires production and a valid https DSN', () => {
    const dsn = 'https://publickey@o123.ingest.us.sentry.io/456789'
    expect(shouldInitErrorMonitoring(true, dsn)).toBe(true)
    expect(shouldInitErrorMonitoring(false, dsn)).toBe(false)
    expect(shouldInitErrorMonitoring(true, '')).toBe(false)
    expect(shouldInitErrorMonitoring(true, 'your-dsn-here')).toBe(false)
    expect(shouldInitErrorMonitoring(true, 'http://publickey@sentry.io/123')).toBe(false)
  })
})

describe('sanitizeBreadcrumb', () => {
  it('drops input events and scrubs navigation/fetch breadcrumbs', () => {
    expect(sanitizeBreadcrumb({ category: 'ui.input', message: 'input' })).toBeNull()

    const nav: Breadcrumb = {
      category: 'navigation',
      data: { from: '/problems?q=secret', to: '/problems/abc?q=secret#top' },
    }
    expect(sanitizeBreadcrumb(nav)?.data).toEqual({
      from: 'https://problempool.tech/problems',
      to: 'https://problempool.tech/problems/abc',
    })

    const fetchCrumb: Breadcrumb = {
      category: 'fetch',
      data: {
        url: 'https://project.supabase.co/rest/v1/problems?select=*&email=user@example.com',
        'url.query': 'email=user@example.com',
        'url.fragment': '#frag',
        status_code: 200,
      },
    }
    expect(sanitizeBreadcrumb(fetchCrumb)?.data).toEqual({
      url: 'https://project.supabase.co/rest/v1/problems',
      'url.query': '[redacted]',
      'url.fragment': '[redacted]',
      status_code: 200,
    })
  })
})

describe('beforeSend', () => {
  it('removes user, request sensitive fields, and query strings', () => {
    const event: ErrorEvent = {
      type: undefined,
      user: { id: 'user-id', email: 'user@example.com', ip_address: '1.2.3.4' },
      request: {
        url: 'https://problempool.tech/problems?q=secret',
        method: 'GET',
        headers: { Authorization: 'Bearer abc' },
        cookies: { session: 'abc' },
        data: { description: 'private submission' },
        query_string: 'q=secret',
      },
      breadcrumbs: [
        { category: 'ui.input', message: 'typed secret' },
        { category: 'fetch', data: { url: 'https://api.example.com/x?token=abc' } },
      ],
      extra: { note: 'see https://example.com/path?token=abc', authorization: 'Bearer abc' },
      message: 'Request failed for user@example.com with token Bearer supersecrettoken',
      exception: {
        values: [
          { type: 'Error', value: 'Failed for user@example.com: https://api.example.com/x?key=secret' },
        ],
      },
    }

    const result = beforeSend(event)

    expect(result.user).toBeUndefined()
    expect(result.request).toEqual({
      url: 'https://problempool.tech/problems',
      method: 'GET',
    })
    expect(result.breadcrumbs).toEqual([
      { category: 'fetch', data: { url: 'https://api.example.com/x' } },
    ])
    expect(result.extra).toEqual({
      note: 'see https://example.com/path',
      authorization: '[redacted]',
    })
    expect(result.message).toBe('Request failed for [email] with token Bearer [redacted]')
    expect(result.exception?.values?.[0]?.value).toBe(
      'Failed for [email]: https://api.example.com/x',
    )
  })
})
