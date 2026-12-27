import { describe, expect, it } from 'vitest'
import { adjustWater, currentWater } from './water.js'

const recipe = { id: 'a', hydrationDefault: (255 / 401) * 100 }

describe('water', () => {
  it('is the recipe\'s own until someone changes it', () => {
    expect(currentWater(recipe, null)).toBe(recipe.hydrationDefault)
    expect(currentWater(recipe, adjustWater(recipe, 70))).toBe(70)
  })

  it('returns to exactly the recipe\'s own when the figures look the same', () => {
    expect(adjustWater(recipe, recipe.hydrationDefault + 1 - 1)).toBeNull()
    expect(adjustWater(recipe, 63.6)).toBeNull()
    expect(adjustWater({ id: 'c', hydrationDefault: 8.25 }, 8.3)).toBeNull()
  })

  it('drops a change made for another recipe or an older version of this one', () => {
    const adjusted = adjustWater(recipe, 70)
    expect(currentWater({ id: 'b', hydrationDefault: 78 }, adjusted)).toBe(78)
    expect(currentWater({ ...recipe, hydrationDefault: 65 }, adjusted)).toBe(65)
    expect(currentWater({ ...recipe, hydrationDefault: null }, adjusted)).toBeNull()
  })
})
