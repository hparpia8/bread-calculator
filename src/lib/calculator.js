/**
 * Dough Calculator — pure calculation engine.
 * No React dependencies. All inputs and outputs are plain objects.
 */

/**
 * Drop binary floating-point noise before a rounding decision.
 *
 * 1700 * 0.003 is 5.1000000000000005, which would ceil to 5.2 instead of 5.1.
 * 150 * 0.69 is 103.49999999999999, which would round to 103 instead of 104.
 * Doubles carry 15-17 significant digits, so 12 keeps every real digit of a
 * kitchen weight and discards only the noise.
 */
function stripFloatNoise(value) {
  return Number(value.toPrecision(12));
}

/**
 * Round grams for an ingredient based on its `precision` field.
 * `precision` is the number of decimal places to ceil-round to (e.g. 1 → 1.5g).
 * When omitted, rounds to the nearest integer.
 *
 * Ceil is used for `precision`-rounded ingredients (typically small-quantity
 * ones like yeast) to guarantee "at-least" dosing.
 */
function roundGrams(value, ingredient) {
  if (ingredient.precision != null) {
    const factor = Math.pow(10, ingredient.precision);
    return Math.ceil(stripFloatNoise(value * factor)) / factor;
  }
  return Math.round(stripFloatNoise(value));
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
 *
 * Note: precision-rounded ingredients use ceil, so the summed output
 * may be slightly above the target (typically <1g). Callers should
 * treat the target as "approximate" and tolerate small drift.
 */
export function calcFromDoughWeight(targetGrams, recipe, hydrationPct) {
  if (targetGrams == null) return null;

  const ingredients = resolveIngredients(recipe, hydrationPct);

  // Total percentage is the sum of all ingredients, but flour ingredients
  // are normalised to sum to 100% of the flour base.
  const nonFlourPctTotal = ingredients
    .filter(ing => !ing.isFlour)
    .reduce((sum, ing) => sum + ing.percentage, 0);

  // Total pct relative to flour base = 100 (flour) + non-flour percentages
  const totalPct = 100 + nonFlourPctTotal;

  const flourGrams = targetGrams / (totalPct / 100);
  return calcFromFlour(flourGrams, recipe, hydrationPct);
}
