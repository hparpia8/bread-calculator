import { useState } from 'react'
import { formatPercent } from '../lib/ingredients'
import { clampHydration } from '../lib/hydration'
import { MinusIcon, PlusIcon } from './Icons'

function StepButton({ label, onClick, disabled, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="grid size-12 shrink-0 place-items-center rounded-full bg-field-well/45
                 transition-colors duration-150 hover:bg-field-well active:bg-solid
                 active:text-on-solid disabled:opacity-35 disabled:hover:bg-field-well/45"
    >
      {children}
    </button>
  )
}

/**
 * `label` is "Water" for someone's own recipe: the slider moves the plain water
 * only, and with milk, egg or a starter in the dough that isn't its hydration.
 */
export default function HydrationControl({
  label = 'Hydration',
  hydration,
  recipeDefault,
  min = 60,
  max = 90,
  onChange,
}) {
  // What is being typed, or null when nobody is typing. Amounts only follow on
  // blur or Enter: passing "7" on while someone types "75" would make them jump.
  const [draft, setDraft] = useState(null)

  const shown = draft ?? formatPercent(hydration)

  const current = draft ? clampHydration(Number(draft), min, max) : hydration

  // Every change ends the typing. iOS keeps the field focused when a button is
  // tapped, so a leftover draft would hide the new value and undo it on blur.
  function commit(value) {
    setDraft(null)
    onChange(clampHydration(value, min, max))
  }

  const fill = `${((hydration - min) / (max - min)) * 100}%`

  function handleKeyDown(e) {
    // Keys accepted by type="number" that don't apply to a percentage.
    if (['-', '+', 'e', 'E'].includes(e.key)) e.preventDefault()
    if (e.key === 'Enter') e.currentTarget.blur()
  }

  return (
    <div
      role="group"
      aria-labelledby="hydration-label"
      className="flex flex-col gap-2 pt-1 short:gap-1.5 short:pt-1.5 md:gap-3 md:pt-0"
    >
      {/* Shorter than its two targets, which keep 44px by spilling into the gaps. */}
      <div className="flex h-9 items-center gap-3 short:h-8">
        <span id="hydration-label" className="text-lg font-semibold">{label}</span>

        {hydration !== recipeDefault && (
          <button
            type="button"
            onClick={() => commit(recipeDefault)}
            className="min-h-11 text-base font-medium text-field-soft underline
                       decoration-2 underline-offset-4"
          >
            Reset to {formatPercent(recipeDefault)}%
          </button>
        )}

        <label className="-mr-2 ml-auto flex min-h-11 cursor-text items-center rounded-xl px-2 text-3xl
                          font-bold tracking-tight transition-colors duration-150 hover:bg-field-well/45
                          focus-within:bg-field-well/45 focus-within:outline-2 focus-within:-outline-offset-2">
          <span className="sr-only">{label} percentage</span>
          <input
            type="number"
            inputMode="decimal"
            enterKeyHint="done"
            value={shown}
            onChange={e => setDraft(e.target.value)}
            onFocus={e => e.currentTarget.select()}
            onBlur={() => { if (draft !== null) commit(current) }}
            onKeyDown={handleKeyDown}
            min={min}
            max={max}
            // Grows with the number, so a typed "77.5" isn't cut off.
            style={{ width: `${Math.max(2, shown.length) + 0.3}ch` }}
            className="bg-transparent text-right outline-none"
          />
          <span aria-hidden="true">%</span>
        </label>
      </div>

      <div className="flex items-center gap-3">
        <StepButton label={`Lower ${label.toLowerCase()} by 1%`} onClick={() => commit(current - 1)} disabled={current <= min}>
          <MinusIcon />
        </StepButton>
        <input
          type="range"
          className="slider"
          style={{ '--fill': fill }}
          min={min}
          max={max}
          value={hydration}
          onChange={e => commit(Number(e.target.value))}
          aria-label={label}
          aria-valuetext={`${formatPercent(hydration)}%`}
        />
        <StepButton label={`Raise ${label.toLowerCase()} by 1%`} onClick={() => commit(current + 1)} disabled={current >= max}>
          <PlusIcon />
        </StepButton>
      </div>
    </div>
  )
}
