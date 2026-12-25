// Privacy helpers shared by analytics and error monitoring.
// All telemetry leaves the browser through these sanitizers so search terms,
// auth codes/tokens, and other query-string data never reach a third party.

const DEFAULT_BASE = 'https://problempool.tech'
const MAX_STRING_LENGTH = 500

const SENSITIVE_KEY_RE =
  /(authorization|cookie|token|secret|password|passwd|apikey|api[_-]?key|email|jwt|session|query|fragment|hash)/i

const URL_IN_TEXT_RE = /https?:\/\/[^\s"'<>)]+/gi
const EMAIL_IN_TEXT_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi
const JWT_IN_TEXT_RE = /\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g
const BEARER_IN_TEXT_RE = /\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{8,}/gi

/** Remove query strings and fragments from an absolute or relative URL. */
export function stripUrlQuery(url: string, base = DEFAULT_BASE): string {
  if (!url) return '/'
  try {
    const parsed = new URL(url, base)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '[url]'
    return `${parsed.origin}${parsed.pathname}`
  } catch {
    return '/'
  }
}

/** Scrub user identifiers, credentials, and URL queries from free text. */
export function sanitizeTelemetryText(value: string): string {
  let sanitized = value
    .replace(URL_IN_TEXT_RE, (match) => stripUrlQuery(match))
    .replace(EMAIL_IN_TEXT_RE, '[email]')
    .replace(JWT_IN_TEXT_RE, '[token]')
    .replace(BEARER_IN_TEXT_RE, '$1 [redacted]')
  if (sanitized.startsWith('/') && !/\s/.test(sanitized) && /[?#]/.test(sanitized)) {
    sanitized = stripUrlQuery(sanitized)
  }
  return sanitized.length > MAX_STRING_LENGTH ? `${sanitized.slice(0, MAX_STRING_LENGTH)}…` : sanitized
}

/**
 * Deep-copy telemetry payload data while removing sensitive keys,
 * query strings, and oversized values. Bounded in width/depth so
 * arbitrary objects can never break error reporting.
 */
export function redactSensitiveData(value: unknown, depth = 0): unknown {
  if (value == null || typeof value === 'number' || typeof value === 'boolean') return value
  if (typeof value === 'string') return sanitizeTelemetryText(value)
  if (typeof value === 'bigint') return value.toString()
  if (typeof value === 'function' || typeof value === 'symbol') return '[redacted]'
  if (depth >= 5) return '[truncated]'

  if (Array.isArray(value)) {
    return value.slice(0, 30).map((item) => redactSensitiveData(item, depth + 1))
  }

  if (typeof value === 'object') {
    const result: Record<string, unknown> = {}
    const entries = Object.entries(value as Record<string, unknown>)
    for (const [key, item] of entries.slice(0, 50)) {
      result[key] = SENSITIVE_KEY_RE.test(key) ? '[redacted]' : redactSensitiveData(item, depth + 1)
    }
    return result
  }

  return '[redacted]'
}
