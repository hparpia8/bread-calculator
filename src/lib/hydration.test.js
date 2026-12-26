import { describe, it, expect } from 'vitest'
import { clampHydration } from './hydration.js'

describe('clampHydration', () => {
  it('keeps values inside the range', () => {
    expect(clampHydration(95, 60, 90)).toBe(90)
    expect(clampHydration(0, 60, 90)).toBe(60)
    expect(clampHydration(77.5, 60, 90)).toBe(77.5)
  })

  it('stays at one decimal when stepping from a typed decimal', () => {
    expect(64.1 - 1).not.toBe(63.1)
    expect(clampHydration(64.1 - 1, 60, 90)).toBe(63.1)
    expect(clampHydration(77.777, 60, 90)).toBe(77.8)
  })
})
