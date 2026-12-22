// Helpers for safe post-auth redirects. Only internal absolute paths are allowed.
export const DEFAULT_AUTH_REDIRECT = '/problems'
export const AUTH_REDIRECT_STORAGE_KEY = 'pp-auth-redirect'

export function sanitizeRedirect(raw: string | null | undefined, fallback = DEFAULT_AUTH_REDIRECT): string {
  if (typeof raw !== 'string') return fallback
  const value = raw.trim()
  if (!value || !value.startsWith('/')) return fallback
  // Reject protocol-relative URLs, backslashes, whitespace and control characters.
  // eslint-disable-next-line no-control-regex
  if (value.startsWith('//') || /[\\\u0000-\u001f\u007f\s]/.test(value)) return fallback

  // Reject encoded protocol-relative/backslash tricks as well.
  try {
    const decoded = decodeURIComponent(value)
    if (decoded.startsWith('//') || decoded.includes('\\')) return fallback
  } catch {
    return fallback
  }

  try {
    const base = 'https://problempool.invalid'
    const parsed = new URL(value, base)
    if (parsed.origin !== base) return fallback
    // Never bounce back to the auth page itself.
    if (parsed.pathname === '/auth' || parsed.pathname.startsWith('/auth/')) return fallback
    return `${parsed.pathname}${parsed.search}${parsed.hash}`
  } catch {
    return fallback
  }
}

export function rememberAuthRedirect(redirectTo: string): void {
  try {
    window.sessionStorage.setItem(AUTH_REDIRECT_STORAGE_KEY, sanitizeRedirect(redirectTo))
  } catch {
    // sessionStorage can be unavailable in private/embedded contexts.
  }
}

export function readStoredAuthRedirect(): string | null {
  try {
    return window.sessionStorage.getItem(AUTH_REDIRECT_STORAGE_KEY)
  } catch {
    return null
  }
}

export function clearStoredAuthRedirect(): void {
  try {
    window.sessionStorage.removeItem(AUTH_REDIRECT_STORAGE_KEY)
  } catch {
    // ignore
  }
}
