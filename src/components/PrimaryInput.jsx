// `type="number"` accepts "-", "+", "e" — none of which make sense for grams.
const BLOCKED_KEYS = ['-', '+', 'e', 'E']

export default function PrimaryInput({ inputMode, value, onChange }) {
  const label = inputMode === 'flour' ? 'Flour weight' : 'Target dough weight'

  return (
    <div className="bg-warm-100 rounded-2xl px-5 pt-4 pb-5">
      <p className="text-xs font-medium text-rye/50 uppercase tracking-widest mb-3">
        {label}
      </p>
      <div className="flex items-baseline gap-2">
        <input
          type="number"
          inputMode="numeric"
          value={value}
          onChange={e => onChange(e.target.value)}
          onKeyDown={e => { if (BLOCKED_KEYS.includes(e.key)) e.preventDefault() }}
          placeholder="0"
          min="0"
          className="flex-1 min-w-0 text-5xl font-bold text-warm-900 bg-transparent
                     outline-none placeholder:text-warm-300 leading-none"
          style={{ fontVariantNumeric: 'tabular-nums' }}
          aria-label={label}
        />
        <span className="text-2xl font-medium text-rye/40 flex-shrink-0 pb-1">g</span>
      </div>
    </div>
  )
}
