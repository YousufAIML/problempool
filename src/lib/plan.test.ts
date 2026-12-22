import { describe, expect, it } from 'vitest'
import { getPlanForContext } from './plan'

const SAMPLE = [
  '---PLAN:PLACEMENT---',
  '## Portfolio',
  'Placement body',
  '---PLAN:HACKATHON---',
  '## Hackathon',
  'Hackathon body',
  '---PLAN:STARTUP---',
  '## Startup',
  'Startup body',
  '---END---',
].join('\n')

describe('getPlanForContext', () => {
  it('extracts each marked plan section', () => {
    expect(getPlanForContext(SAMPLE, 'placement')).toBe('## Portfolio\nPlacement body')
    expect(getPlanForContext(SAMPLE, 'hackathon')).toBe('## Hackathon\nHackathon body')
    expect(getPlanForContext(SAMPLE, 'startup')).toBe('## Startup\nStartup body')
  })

  it('returns empty string when a section is missing', () => {
    expect(getPlanForContext('---PLAN:PLACEMENT---\nbody', 'startup')).toBe('')
  })

  it('returns raw content for an unknown context', () => {
    expect(getPlanForContext('raw plan', 'other')).toBe('raw plan')
  })
})
