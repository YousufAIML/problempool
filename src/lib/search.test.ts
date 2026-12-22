import { describe, expect, it } from 'vitest'
import { sanitizeSearchTerm } from './search'

describe('sanitizeSearchTerm', () => {
  it('trims and collapses whitespace', () => {
    expect(sanitizeSearchTerm('  rural   exam ')).toBe('rural exam')
  })

  it('strips PostgREST or-filter syntax characters', () => {
    expect(sanitizeSearchTerm('a,b(c)"d\\e')).toBe('a b c d e')
  })

  it('neutralizes SQL LIKE wildcards', () => {
    expect(sanitizeSearchTerm('100%_done*')).toBe('100 done')
  })

  it('returns empty for blank input', () => {
    expect(sanitizeSearchTerm('   ')).toBe('')
  })

  it('caps very long queries', () => {
    expect(sanitizeSearchTerm('a'.repeat(200)).length).toBeLessThanOrEqual(100)
  })
})
