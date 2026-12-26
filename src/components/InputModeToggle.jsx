const modes = [
  { value: 'flour', label: 'By flour weight' },
  { value: 'dough', label: 'By dough weight' },
]

export default function InputModeToggle({ inputMode, onToggle }) {
  return (
    <div
      role="group"
      aria-label="Calculate from"
      className="grid grid-cols-2 gap-1 rounded-2xl bg-field-well/45 p-1 short:p-0.5"
    >
      {modes.map(mode => {
        const isSelected = inputMode === mode.value
        return (
          <button
            key={mode.value}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onToggle(mode.value)}
            className={`min-h-11 rounded-xl px-2 font-semibold transition-colors duration-150 ${
              isSelected ? 'bg-solid text-on-solid' : 'text-field-ink hover:bg-field-well'
            }`}
          >
            {mode.label}
          </button>
        )
      })}
    </div>
  )
}
