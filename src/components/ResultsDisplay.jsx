import { formatGrams, formatPercent, toneClass } from '../lib/ingredients'
import { CheckIcon } from './Icons'

function Amount({ grams, className }) {
  if (!(grams > 0)) {
    return (
      <span className="text-4xl leading-none font-medium text-ink-soft">
        <span aria-hidden="true">–</span>
        <span className="sr-only">{grams === 0 ? 'under half a gram' : 'no amount yet'}</span>
      </span>
    )
  }
  return (
    <span className="flex shrink-0 items-baseline gap-1">
      <span className={className}>{formatGrams(grams)}</span>
      <span className="text-xl font-semibold text-ink-soft">g</span>
    </span>
  )
}

/**
 * The weigh list. Each row is one large target: tap it once that ingredient is
 * in the bowl. Rows are always listed, with dashes until there is a weight, so
 * nothing shifts when amounts appear.
 */
export default function ResultsDisplay({
  recipe,
  ingredients,
  totalGrams,
  isWeighed,
  onToggleWeighed,
  onClearWeighed,
}) {
  const weighedCount = ingredients.filter(isWeighed).length

  return (
    <section
      aria-labelledby="weigh-list-title"
      className="flex grow-3 flex-col bg-sheet md:min-h-dvh md:pr-[max(1.5rem,env(safe-area-inset-right))]
                 md:pl-6 lg:px-12"
    >
      <h2
        id="weigh-list-title"
        className="sr-only md:not-sr-only md:pt-10 md:pb-4 md:pl-4 md:text-4xl md:font-bold
                   md:tracking-tight md:text-balance md:wrap-anywhere"
      >
        {recipe.name}
      </h2>

      <ul className="flex flex-1 flex-col divide-y divide-line px-4 md:flex-none md:px-0">
        {ingredients.map(ing => {
          const weighed = isWeighed(ing)
          return (
            <li key={ing.id} className="flex flex-1">
              <label
                className="flex min-h-12 w-full items-center gap-3 short:min-h-11 has-focus-visible:outline-3
                           has-focus-visible:-outline-offset-2 has-focus-visible:outline-ink
                           md:min-h-[clamp(5rem,13dvh,9rem)] md:gap-5 md:rounded-2xl md:px-4 md:has-enabled:hover:bg-sheet-tint"
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={weighed}
                  disabled={!(ing.grams > 0)}
                  onChange={() => onToggleWeighed(ing)}
                />
                {/* Hollow with a colour chip until ticked, then filled with a check. */}
                <span
                  aria-hidden="true"
                  className={`grid size-7 shrink-0 place-items-center rounded-lg border-2 border-ink
                              text-mark md:size-9 md:rounded-xl ${weighed ? toneClass(ing) : ''}`}
                >
                  {weighed ? (
                    <CheckIcon className="size-5 md:size-6" />
                  ) : (
                    <span className={`size-3.5 rounded-sm md:size-4.5 ${toneClass(ing)}`} />
                  )}
                </span>

                <span className={`min-w-0 flex-1 leading-tight wrap-anywhere ${weighed ? 'text-ink-soft' : ''}`}>
                  <span className="text-lg font-semibold md:text-2xl">{ing.name}</span>
                  {' '}
                  <span className="ml-1 text-base whitespace-nowrap text-ink-soft md:text-xl">
                    {formatPercent(ing.percentage)}%
                  </span>
                </span>

                <Amount
                  grams={ing.grams}
                  className={`text-4xl leading-none tracking-tight md:text-6xl lg:text-7xl ${
                    weighed ? 'font-medium text-ink-soft' : 'font-bold'
                  }`}
                />
              </label>
            </li>
          )
        })}
      </ul>

      <div
        className="sticky bottom-0 flex min-h-14 items-center justify-between gap-3 border-t-2 border-ink
                   bg-sheet px-4 pb-[env(safe-area-inset-bottom)] short:min-h-12
                   md:min-h-[clamp(5rem,14dvh,10rem)]"
      >
        <div className="flex flex-wrap items-center gap-x-4">
          <span className="text-lg font-semibold md:text-2xl">Total dough</span>
          {weighedCount > 0 && (
            <button
              type="button"
              onClick={onClearWeighed}
              className="min-h-11 text-base text-ink-soft underline decoration-2 underline-offset-4"
            >
              Clear {weighedCount} ticked
            </button>
          )}
        </div>
        <output aria-label="Total dough">
          <Amount grams={totalGrams} className="text-4xl leading-none font-bold tracking-tight md:text-6xl lg:text-7xl" />
        </output>
      </div>
    </section>
  )
}
