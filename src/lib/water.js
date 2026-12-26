import { formatPercent } from './ingredients'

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

/** The change to store, or null when it shows the same figure as the recipe's own. */
export function adjustWater(recipe, value) {
  if (formatPercent(value) === formatPercent(recipe.hydrationDefault)) return null
  return { recipeId: recipe.id, from: recipe.hydrationDefault, value }
}
