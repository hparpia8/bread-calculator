// `type="number"` accepts "-", "+", "e", none of which make sense for grams.
const BLOCKED_KEYS = ['-', '+', 'e', 'E']

// One-tap amounts, for when typing with floury hands is a nuisance.
const PRESETS = {
  flour: [250, 500, 750, 1000],
  dough: [450, 900, 1350, 1800],
}

export default function PrimaryInput({ inputMode, value, onChange }) {
  const label = inputMode === 'flour' ? 'Flour weight' : 'Target dough weight'
  // Step the type down before a long number runs out of room.
  const size =
    value.length > 5 ? 'text-6xl'
      : value.length > 4 ? 'text-7xl'
        : 'text-8xl short:text-7xl roomy:text-9xl'

  function handleKeyDown(e) {
    if (BLOCKED_KEYS.includes(e.key)) e.preventDefault()
    if (e.key === 'Enter') e.currentTarget.blur()
  }

  return (
    <div>
      <label
        className="flex h-22 cursor-text items-center gap-2 short:h-16 border-b-2 md:h-24 roomy:h-32 border-field-ink
                   focus-within:border-b-4"
      >
        <span className="sr-only">{label} in grams</span>
        <input
          type="number"
          inputMode="numeric"
          enterKeyHint="done"
          value={value}
          onChange={e => onChange(e.target.value)}
          onFocus={e => e.currentTarget.select()}
          onKeyDown={handleKeyDown}
          placeholder="0"
          min="0"
          className={`min-w-0 flex-1 bg-transparent leading-none font-bold tracking-[-0.03em]
                      outline-none placeholder:text-field-ink/75 ${size}`}
        />
        <span aria-hidden="true" className="self-end pb-3 text-3xl short:pb-2 font-semibold">g</span>
      </label>

      <div role="group" aria-label={`Quick ${label.toLowerCase()}`} className="mt-3 grid grid-cols-4 gap-2 short:mt-1.5">
        {PRESETS[inputMode].map(grams => {
          const isSelected = Number(value) === grams
          return (
            <button
              key={grams}
              type="button"
              aria-pressed={isSelected}
              aria-label={`${grams} grams`}
              onClick={() => onChange(String(grams))}
              className={`min-h-11 rounded-xl text-lg font-semibold transition-colors duration-150 ${
                isSelected
                  ? 'bg-solid text-on-solid'
                  : 'bg-field-well/45 text-field-ink hover:bg-field-well'
              }`}
            >
              {grams}
            </button>
          )
        })}
      </div>
    </div>
  )
}
