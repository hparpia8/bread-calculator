/**
 * Cups, spoons and millilitres to grams. Everything is weighed in grams, so a
 * volume is only a way to enter an amount.
 *
 * Weights: King Arthur Baking's ingredient weight chart, read December 2026,
 * https://www.kingarthurbaking.com/learn/ingredient-weight-chart
 * Volumes: NIST's kitchen equivalents (teaspoon 5 ml, tablespoon 15 ml, cup
 * 240 ml), https://www.nist.gov/pml/owm/metric-si/metric-kitchen
 * Water, milk and similar liquids count as 1 g per ml. The chart gives them
 * 8 oz to the cup, the same rule for a slightly smaller cup.
 */

export const UNITS = ['g', 'ml', 'cup', 'tbsp', 'tsp']

const ML = { ml: 1, tsp: 5, tbsp: 15, cup: 240 }

const perCup = grams => grams / ML.cup
const perTablespoon = grams => grams / ML.tbsp

// Grams per ml. A name has to match one of these exactly, after the words in
// IGNORED are taken out. Anything else is asked for in grams, because a wrong
// guess can be far off: a tablespoon of kosher salt is 8 g or 16 g by brand.
const WEIGHTS = new Map([
  [perCup(120), [
    'flour', 'white flour', 'plain flour', 'strong flour', 'strong white flour', 'white bread flour',
    'bread flour', 'all-purpose flour', 'all purpose flour', 'ap flour', 'high-gluten flour',
    'cake flour', 'buckwheat flour',
  ]],
  [perCup(113), ['whole wheat flour', 'whole wheat', 'wholemeal flour', 'wholewheat flour', 'self-rising flour']],
  [perCup(116), ['00 flour', 'tipo 00 flour']],
  [perCup(106), ['rye flour', 'rye', 'medium rye flour', 'white rye flour', 'pumpernickel flour', 'pastry flour']],
  [perCup(99), ['spelt flour', 'spelt']],
  [perCup(163), ['semolina flour', 'semolina']],
  [perCup(124), ['durum flour']],
  [perCup(92), ['oat flour']],
  [perCup(96), ['almond flour']],
  [perCup(142), ['rice flour', 'white rice flour']],

  [1, [
    'water', 'milk', 'whole milk', 'skim milk', 'skimmed milk', 'buttermilk', 'cream', 'heavy cream',
    'whipping cream', 'sour cream', 'yogurt', 'yoghurt', 'greek yogurt',
  ]],
  [perCup(241), ['coconut milk', 'full-fat coconut milk']],

  [perCup(226), ['butter']],
  [perCup(200), ['olive oil', 'extra virgin olive oil']],
  [perCup(198), ['oil', 'vegetable oil', 'sugar', 'white sugar', 'granulated sugar']],
  [perCup(213), ['brown sugar', 'light brown sugar', 'dark brown sugar']],
  [perCup(113), ['icing sugar', 'powdered sugar', "confectioners' sugar"]],
  [perTablespoon(21), ['honey']],
  [perCup(312), ['maple syrup', 'corn syrup']],
  [perCup(340), ['molasses']],
  [perTablespoon(21.5), ['malt syrup', 'barley malt syrup']],

  [perTablespoon(18), ['salt', 'table salt', 'fine salt', 'fine sea salt']],
  [perTablespoon(8), ['diamond crystal kosher salt']],
  [perTablespoon(16), ['morton kosher salt', "morton's kosher salt"]],
  [perTablespoon(9), ['instant yeast', 'instant dry yeast', 'instant dried yeast']],

  [perTablespoon(9), ['vital wheat gluten', 'non-diastatic malt powder', 'poppy seeds']],
  [perCup(112), ['milk powder', 'dry milk', 'dried milk', 'skim milk powder', 'nonfat dry milk']],
  [perCup(184), ['potato flour']],
  [perCup(84), ['cocoa', 'cocoa powder']],
  [perCup(142), ['sesame seeds']],
  [perCup(140), ['sunflower seeds', 'flaxseed', 'flax seeds', 'flaxseeds']],
  [perCup(160), ['pumpkin seeds']],
  [perCup(89), ['oats', 'rolled oats', 'old-fashioned oats', 'quick oats']],
  [perCup(149), ['raisins']],
  [perCup(113), ['chopped walnuts']],
].flatMap(([density, names]) => names.map(name => [name, density])))

// They say how an ingredient is used or prepared, not how heavy it is.
const IGNORED = new Set([
  'warm', 'cold', 'cool', 'hot', 'boiling', 'lukewarm', 'iced', 'room', 'temp', 'temperature',
  'melted', 'softened', 'salted', 'unsalted', 'organic', 'unbleached',
])

function densityOf(name) {
  const plain = name
    .toLowerCase()
    .replaceAll('’', "'")
    .replace(/\(.*?\)/g, ' ') // "Flour (yudane)"
    .replace(/,.*$/, ' ') // "Butter, melted"
    .replace(/\d+(\.\d+)?\s*%/g, ' ') // "2% milk"
    .split(/\s+/)
    .filter(word => word && !IGNORED.has(word))
    .join(' ')
  return WEIGHTS.get(plain) ?? null
}

/**
 * Grams for an amount, or null when a volume of this ingredient isn't known.
 * Converted amounts are rounded, because no cup is accurate to a tenth.
 */
export function toGrams(amount, unit, name) {
  if (unit === 'g') return amount
  const density = densityOf(name)
  if (density === null) return null
  const grams = Number((amount * ML[unit] * density).toPrecision(12))
  return grams >= 10 ? Math.round(grams) : Math.max(0.1, Math.round(grams * 10) / 10)
}
