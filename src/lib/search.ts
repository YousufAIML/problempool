// Normalizes user search input for safe use inside a PostgREST `or=` filter.
// Strips filter syntax characters and neutralizes SQL LIKE wildcards so the
// term is matched literally inside the surrounding `*...*` pattern.
export function sanitizeSearchTerm(raw: string): string {
  const normalized = raw
    .trim()
    .slice(0, 100)
    .replace(/[(),"\\]/g, ' ')
    .replace(/[%_*]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return normalized
}
