import { track, type BeforeSendEvent } from '@vercel/analytics/react'
import { stripUrlQuery } from './privacy'

export type AnalyticsProperties = Record<string, string | number | boolean | null | undefined>

/**
 * Vercel's analytics scripts are only served on Vercel deployments over
 * HTTPS. Skip localhost / vite preview so they never request missing scripts.
 */
export function shouldLoadVercelAnalytics(
  isProduction = import.meta.env.PROD,
  protocol = typeof window !== 'undefined' ? window.location.protocol : '',
): boolean {
  return isProduction && protocol === 'https:'
}

/**
 * Strip query strings and fragments from analytics URLs before they leave the
 * browser. Search text, auth redirect params, and filter params stay private.
 */
export function beforeVercelSend<T extends { url: string }>(event: T): T {
  return { ...event, url: stripUrlQuery(event.url) }
}

export function trackEvent(name: string, properties?: AnalyticsProperties): void {
  if (typeof window === 'undefined' || !shouldLoadVercelAnalytics()) return
  try {
    track(name, properties)
  } catch {
    // Analytics must never interfere with user actions.
  }
}

export type { BeforeSendEvent }
