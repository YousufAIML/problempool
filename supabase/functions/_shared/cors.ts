// Shared CORS handling for ProblemPool edge functions.
// Configure extra origins with the ALLOWED_ORIGINS secret (comma-separated),
// e.g. ALLOWED_ORIGINS="https://problempool.tech,http://localhost:3000"
// Setting ALLOWED_ORIGINS overrides the defaults below.

const DEFAULT_ALLOWED_ORIGINS = [
  'https://problempool.tech',
  'https://www.problempool.tech',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
]

function normalizeOrigin(origin: string): string {
  return origin.trim().replace(/\/+$/, '').toLowerCase()
}

export function getAllowedOrigins(): string[] {
  const raw = Deno.env.get('ALLOWED_ORIGINS')
  if (!raw || !raw.trim()) return [...DEFAULT_ALLOWED_ORIGINS]
  const parsed = raw
    .split(',')
    .map((origin) => normalizeOrigin(origin))
    .filter(Boolean)
  return parsed.length ? parsed : [...DEFAULT_ALLOWED_ORIGINS]
}

export function corsHeaders(req: Request): Record<string, string> {
  const allowed = getAllowedOrigins()
  const origin = req.headers.get('Origin')
  const normalizedOrigin = origin ? normalizeOrigin(origin) : ''
  const wildcard = allowed.includes('*')
  const matched = normalizedOrigin && (wildcard || allowed.includes(normalizedOrigin))
    ? normalizedOrigin
    : ''

  const headers: Record<string, string> = {
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-cron-secret',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  }
  if (wildcard) headers['Access-Control-Allow-Origin'] = '*'
  else if (matched) headers['Access-Control-Allow-Origin'] = matched
  return headers
}
