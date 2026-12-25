import { describe, expect, it } from 'vitest'
import { beforeVercelSend, shouldLoadVercelAnalytics } from './analytics'

describe('shouldLoadVercelAnalytics', () => {
  it('only enables analytics on production HTTPS pages', () => {
    expect(shouldLoadVercelAnalytics(true, 'https:')).toBe(true)
    expect(shouldLoadVercelAnalytics(false, 'https:')).toBe(false)
    expect(shouldLoadVercelAnalytics(true, 'http:')).toBe(false)
  })
})

describe('beforeVercelSend', () => {
  it('strips query strings and fragments from tracked URLs', () => {
    expect(
      beforeVercelSend({
        type: 'pageview',
        url: 'https://problempool.tech/auth?code=secret#callback',
      }),
    ).toEqual({ type: 'pageview', url: 'https://problempool.tech/auth' })
  })
})
