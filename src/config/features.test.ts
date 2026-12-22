import { describe, expect, it } from 'vitest'
import { FREE_ACCESS_MODE, SHOW_BILLING_UI } from './features'

describe('feature flags', () => {
  it('keeps free access enabled and billing UI hidden', () => {
    expect(FREE_ACCESS_MODE).toBe(true)
    expect(SHOW_BILLING_UI).toBe(false)
  })
})
