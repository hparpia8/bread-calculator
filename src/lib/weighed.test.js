import { describe, it, expect } from 'vitest'
import { keepWeighed } from './weighed.js'

const batch = (flour, water) => [{ id: 'flour', grams: flour }, { id: 'water', grams: water }]

describe('keepWeighed', () => {
  it('returns the same object while every amount still stands', () => {
    const weighed = { flour: 500, water: 390 }
    expect(keepWeighed(weighed, batch(500, 390))).toBe(weighed)
  })

  it('drops only the ingredient whose amount changed', () => {
    expect(keepWeighed({ flour: 500, water: 390 }, batch(500, 395))).toEqual({ flour: 500 })
  })

  it('does not bring ticks back when the earlier weight returns', () => {
    const afterChange = keepWeighed({ flour: 500, water: 390 }, batch(1000, 780))
    expect(keepWeighed(afterChange, batch(500, 390))).toEqual({})
  })

  it('drops everything when there are no amounts', () => {
    expect(keepWeighed({ flour: 500 }, [{ id: 'flour', percentage: 100 }])).toEqual({})
  })
})
