import { describe, expect, it } from 'vitest'
import { UNITS, toGrams } from './measures.js'

describe('toGrams', () => {
  // From King Arthur Baking's ingredient weight chart.
  it.each([
    [1, 'cup', 'Bread flour', 120],
    [1, 'cup', 'Whole wheat flour', 113],
    [1, 'cup', 'Granulated sugar', 198],
    [1, 'cup', 'Brown sugar', 213],
    [0.5, 'cup', 'Butter', 113],
    [0.25, 'cup', 'Olive oil', 50],
    [1, 'tbsp', 'Honey', 21],
    [1, 'tbsp', 'Table salt', 18],
    [1, 'tbsp', 'Instant yeast', 9],
    [2, 'tsp', 'Instant yeast', 6],
    [2.25, 'tsp', 'Instant yeast', 6.8],
    [2, 'tbsp', 'Vital wheat gluten', 18],
  ])('%s %s of %s is %s g', (amount, unit, name, grams) => {
    expect(toGrams(amount, unit, name)).toBe(grams)
  })

  it('counts water and milk as 1 g per ml, in every unit', () => {
    expect(UNITS.slice(1).map(unit => toGrams(100, unit, 'Water'))).toEqual([100, 24000, 1500, 500])
    expect(toGrams(1, 'cup', '2% milk')).toBe(240)
  })

  it('never changes grams, whatever the ingredient', () => {
    expect(toGrams(12.34, 'g', 'Anything')).toBe(12.34)
  })

  it('looks past how an ingredient is prepared', () => {
    for (const name of ['Bread flour (yudane)', 'BREAD FLOUR', 'Unbleached bread flour', ' bread  flour ']) {
      expect(toGrams(1, 'cup', name)).toBe(120)
    }
    expect(toGrams(1, 'cup', 'Boiling water (yudane)')).toBe(240)
    expect(toGrams(1, 'cup', 'Salted butter, softened')).toBe(226)
  })

  it('reads a kind that comes after a comma or in brackets', () => {
    expect(toGrams(1, 'cup', 'Flour, almond')).toBe(96)
    expect(toGrams(1, 'cup', 'Flour (whole wheat)')).toBe(113)
    expect(toGrams(1, 'cup', 'Milk (dry)')).toBe(112)
    expect(toGrams(1, 'cup', 'Flour, bread (for the levain)')).toBe(120)
    expect(toGrams(1, 'cup', 'All‑purpose flour')).toBe(120)
  })

  it.each([
    'Salt, kosher', 'Salt (kosher)', 'Milk, powdered', 'Flour (coconut)', 'Butter (peanut)', 'Flour, sifted',
    'Butter milk', 'Coconut water', 'Oat milk', 'Whole wheat bread flour', 'Starter',
    'Kosher salt', 'Sea salt', 'Levain', 'Coconut flour', 'Peanut butter', 'Active dry yeast', 'Yeast', 'Egg',
    'Bread', 'Butter milk powder', '',
  ])('does not guess for %j', name => {
    expect(toGrams(1, 'cup', name)).toBeNull()
  })

  it('rounds to whole grams, or a tenth under 10 g, and never to nothing', () => {
    expect(toGrams(1 / 3, 'cup', 'Bread flour')).toBe(40)
    expect(toGrams(1, 'tbsp', 'Sugar')).toBe(12)
    expect(toGrams(0.25, 'tsp', 'Instant yeast')).toBe(0.8)
    expect(toGrams(0.01, 'tsp', 'Instant yeast')).toBe(0.1)
  })
})
