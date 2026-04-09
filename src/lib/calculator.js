/**
 * Dough Calculator — pure calculation engine.
 * No React dependencies. All inputs and outputs are plain objects.
 */

/**
 * Round grams for an ingredient.
 * Yeast is rounded up (ceil) to 1 decimal place (e.g. 1.5g).
 * All other ingredients are rounded to the nearest integer.
 */
function roundGrams(value, ingredient) {
  if (ingredient.id === 'yeast') {
    return Math.ceil(value * 10) / 10;
  }
  return Math.round(value);
}

/**
 * Resolve ingredients by substituting the hydration percentage
 * for any ingredient marked as dynamic.
 */
export function resolveIngredients(recipe, hydrationPct) {
  return recipe.ingredients.map(ing => ({
    ...ing,
    percentage: ing.dynamic ? hydrationPct : ing.percentage,
  }));
}

/**
 * Calculate ingredient grams from a given total flour weight.
 *
 * For recipes with multiple flour ingredients (e.g. Country Brown with
 * 80% bread flour + 20% whole wheat), flourGrams represents the total
 * flour and is distributed proportionally across all isFlour ingredients.
 */
export function calcFromFlour(flourGrams, recipe, hydrationPct) {
  if (flourGrams == null) return null;

  const ingredients = resolveIngredients(recipe, hydrationPct);

  // Sum of all flour-ingredient percentages (usually 100, but could differ)
  const flourPctTotal = ingredients
    .filter(ing => ing.isFlour)
    .reduce((sum, ing) => sum + ing.percentage, 0);

  return ingredients.map(ing => {
    const raw = ing.isFlour
      ? flourGrams * (ing.percentage / flourPctTotal)
      : flourGrams * (ing.percentage / 100);
    return { ...ing, grams: roundGrams(raw, ing) };
  });
}

/**
 * Calculate ingredient grams from a target total dough weight.
 * Back-calculates flour first, then delegates to calcFromFlour.
 */
export function calcFromDoughWeight(targetGrams, recipe, hydrationPct) {
  if (targetGrams == null) return null;

  const ingredients = resolveIngredients(recipe, hydrationPct);

  // Total percentage is the sum of all ingredients, but flour ingredients
  // are normalised to sum to 100% of the flour base.
  const flourPctTotal = ingredients
    .filter(ing => ing.isFlour)
    .reduce((sum, ing) => sum + ing.percentage, 0);

  const nonFlourPctTotal = ingredients
    .filter(ing => !ing.isFlour)
    .reduce((sum, ing) => sum + ing.percentage, 0);

  // Total pct relative to flour base = 100 (flour) + non-flour percentages
  const totalPct = 100 + nonFlourPctTotal;

  const flourGrams = targetGrams / (totalPct / 100);
  return calcFromFlour(flourGrams, recipe, hydrationPct);
}
