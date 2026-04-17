/**
 * Format grams for display. Shows 1 decimal place for fractional values,
 * whole number for integers.
 */
function fmtGrams(g) {
  return Number.isInteger(g) ? String(g) : g.toFixed(1);
}

/**
 * Displays ingredient weights as rows.
 * When results is null (no input), shows placeholder dashes using the recipe's
 * ingredient list — so layout is stable and there's no shift when values appear.
 */
export default function ResultsDisplay({ results, recipe, inputMode, totalGrams }) {
  // Placeholder rows derived from the recipe when no input is entered
  const rows = results ?? recipe.ingredients.map(ing => ({ ...ing, grams: null }))
  const showTotal = inputMode === 'flour'

  return (
    <div className="rounded-2xl overflow-hidden bg-warm-100">
      {rows.map((ing, i) => {
        const isLast = i === rows.length - 1
        return (
          <div
            key={ing.id}
            className={`flex items-center justify-between px-5 py-4
                        ${!isLast ? 'border-b border-warm-200' : ''}`}
          >
            <span className="text-sm font-medium text-warm-700">{ing.name}</span>

            <div className="flex items-baseline gap-1">
              {ing.grams != null && ing.grams > 0 ? (
                <>
                  <span
                    className="text-2xl font-bold text-warm-900"
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {fmtGrams(ing.grams)}
                  </span>
                  <span className="text-xs font-medium text-rye/40">g</span>
                </>
              ) : (
                <span className="text-2xl font-bold text-warm-300">—</span>
              )}
            </div>
          </div>
        )
      })}

      {/* Total dough weight — flour mode only */}
      {showTotal && (
        <div className="flex items-center justify-between px-5 py-4 bg-rye/[0.06] border-t border-warm-200">
          <span className="text-sm font-semibold text-rye">Total dough weight</span>
          <div className="flex items-baseline gap-1">
            {totalGrams != null && totalGrams > 0 ? (
              <>
                <span
                  className="text-2xl font-bold text-rye"
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {fmtGrams(totalGrams)}
                </span>
                <span className="text-xs font-semibold text-rye/60">g</span>
              </>
            ) : (
              <span className="text-2xl font-bold text-rye/30">—</span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
