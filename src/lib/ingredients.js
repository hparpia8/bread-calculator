/**
 * Display helpers for recipe data. Pure functions, no React.
 */

// Full class names, so Tailwind can find them at build time.
const TONES = {
  flour: 'bg-flour',
  grain: 'bg-grain',
  water: 'bg-water',
  salt: 'bg-salt',
  yeast: 'bg-yeast',
  starter: 'bg-starter',
  other: 'bg-other',
}

/** Background class for an ingredient. Unknown ones share the starter colour. */
export function toneClass(ingredient) {
  if (ingredient.dynamic) return TONES.water
  if (ingredient.tone) return TONES[ingredient.tone]
  if (ingredient.isFlour) {
    return ingredient.id.startsWith('whole') ? TONES.grain : TONES.flour
  }
  return TONES[ingredient.id] ?? TONES.starter
}

/** Whole grams as they are, anything else to one decimal place. */
export function formatGrams(grams) {
  return Number.isInteger(grams) ? String(grams) : grams.toFixed(1)
}

/**
 * A percentage short enough to read. The built-in ones have one decimal at
 * most, but 94 g of water in 401 g of flour is 23.4413965…%.
 */
export function formatPercent(percentage) {
  return String(Number(percentage.toFixed(percentage < 10 ? 2 : 1)))
}

/**
 * What sets a recipe apart from the others, e.g.
 * "20% whole wheat flour, 0.4% instant yeast, 5 h bulk" (the time never wraps).
 * Someone's own recipe can have ten ingredients, so it only gets a summary.
 */
export function describeRecipe(recipe) {
  if (recipe.custom) {
    const count = recipe.ingredients.length
    const parts = [`${count} ${count === 1 ? 'ingredient' : 'ingredients'}`]
    if (recipe.hydrationDefault != null) parts.push(`${formatPercent(recipe.hydrationDefault)}% water`)
    return parts.join(', ')
  }
  const [, ...extraFlours] = recipe.ingredients.filter(ing => ing.isFlour)
  const leavening = recipe.ingredients.filter(
    ing => !ing.isFlour && !ing.dynamic && ing.id !== 'salt',
  )
  const parts = [...extraFlours, ...leavening].map(
    ing => `${ing.percentage}% ${ing.name.toLowerCase()}`,
  )
  const hours = recipe.bulkFermentation?.durationHours
  if (hours) parts.push(`${hours}\u00a0h\u00a0bulk`)
  return parts.join(', ')
}
