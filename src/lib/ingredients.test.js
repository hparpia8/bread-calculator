import { describe, it, expect } from 'vitest'
import { describeRecipe, formatGrams, toneClass } from './ingredients.js'
import countryBrown from '../data/recipes/country-brown.json'
import basicLevain from '../data/recipes/basic-levain.json'

describe('formatGrams', () => {
  it('keeps whole grams whole and shows fractions to one decimal', () => {
    expect(formatGrams(390)).toBe('390')
    expect(formatGrams(1.5)).toBe('1.5')
    expect(formatGrams(902.5)).toBe('902.5')
  })
})

describe('toneClass', () => {
  it('gives each kind of ingredient its own colour', () => {
    const tones = countryBrown.ingredients.map(toneClass)
    expect(new Set(tones).size).toBe(countryBrown.ingredients.length)
  })

  it('falls back to the starter colour for an ingredient it does not know', () => {
    expect(toneClass({ id: 'honey', percentage: 5 })).toBe('bg-starter')
  })
})

describe('describeRecipe', () => {
  it('names the second flour, the leavening and the bulk time', () => {
    expect(describeRecipe(countryBrown)).toBe(
      '20% whole wheat flour, 0.4% instant yeast, 5\u00a0h\u00a0bulk',
    )
  })

  it('works for a levain recipe', () => {
    expect(describeRecipe(basicLevain)).toBe('20% levain / starter, 8\u00a0h\u00a0bulk')
  })

  it('leaves the bulk time out when a recipe has none', () => {
    expect(describeRecipe({ ...basicLevain, bulkFermentation: undefined })).toBe(
      '20% levain / starter',
    )
  })
})
