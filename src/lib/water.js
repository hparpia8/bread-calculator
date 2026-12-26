/**
 * Where the water slider stands. Only a change by hand is stored, together with
 * the recipe and the default it was made for. If either is different now, for
 * example because the recipe was edited or deleted, the change no longer counts.
 */
export function currentWater(recipe, adjusted) {
  const isCurrent =
    adjusted?.recipeId === recipe.id && adjusted.from === recipe.hydrationDefault
  return isCurrent ? adjusted.value : recipe.hydrationDefault
}

// The slider works in steps of one decimal, the recipe's own figure may not.
const toOneDecimal = value => Math.round(value * 10)

/** The change to store, or null when it comes to the recipe's own figure. */
export function adjustWater(recipe, value) {
  if (toOneDecimal(value) === toOneDecimal(recipe.hydrationDefault)) return null
  return { recipeId: recipe.id, from: recipe.hydrationDefault, value }
}
