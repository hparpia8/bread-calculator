/**
 * Ticks are stored as ingredient id -> the grams it was ticked at. Keep only
 * those whose amount still stands, so going back to an earlier weight for a
 * new batch doesn't bring old ticks back. Returns the same object if all do.
 */
export function keepWeighed(weighed, ingredients) {
  const ids = Object.keys(weighed)
  const kept = ids.filter(id => ingredients.some(ing => ing.id === id && ing.grams === weighed[id]))
  if (kept.length === ids.length) return weighed
  return Object.fromEntries(kept.map(id => [id, weighed[id]]))
}
