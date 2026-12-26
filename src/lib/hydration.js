/**
 * Keep a hydration percentage inside the recipe's range, at one decimal.
 * Rounding also drops float noise: 64.1 - 1 is 63.099999999999994.
 */
export function clampHydration(value, min, max) {
  return Math.min(max, Math.max(min, Math.round(value * 10) / 10))
}
