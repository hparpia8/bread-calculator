import { useState, useEffect } from 'react'

export default function HydrationControl({ hydration, min = 60, max = 90, onChange }) {
  // Local string for the numeric input so user can freely type mid-value
  const [inputStr, setInputStr] = useState(String(hydration))

  // Sync when parent changes hydration (e.g. recipe switch)
  useEffect(() => {
    setInputStr(String(hydration))
  }, [hydration])

  function handleSlider(e) {
    const val = Number(e.target.value)
    onChange(val)
    setInputStr(String(val))
  }

  // Only update local string while typing; commit to parent on blur/Enter.
  // Propagating mid-input would briefly jump results while the user is still
  // mid-edit (e.g. typing "75" momentarily reads as "7").
  function handleNumericChange(e) {
    setInputStr(e.target.value)
  }

  function commitNumeric() {
    const val = Math.min(max, Math.max(min, Number(inputStr) || min))
    onChange(val)
    setInputStr(String(val))
  }

  function handleNumericKeyDown(e) {
    // Block keys accepted by type="number" that don't apply to hydration %.
    if (['-', '+', 'e', 'E'].includes(e.key)) {
      e.preventDefault()
      return
    }
    if (e.key === 'Enter') {
      e.currentTarget.blur()
    }
  }

  return (
    <div className="flex flex-col gap-3 px-1">
      {/* Label + numeric input */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-rye/50 uppercase tracking-widest">
          Hydration
        </span>
        <div className="flex items-center gap-1">
          <input
            type="number"
            inputMode="numeric"
            value={inputStr}
            onChange={handleNumericChange}
            onBlur={commitNumeric}
            onKeyDown={handleNumericKeyDown}
            min={min}
            max={max}
            className="w-11 text-right text-base font-semibold text-rye bg-transparent
                       outline-none focus:underline decoration-rye/40"
            style={{ fontVariantNumeric: 'tabular-nums' }}
            aria-label="Hydration percentage"
          />
          <span className="text-base font-medium text-rye/60">%</span>
        </div>
      </div>

      {/* Slider */}
      <input
        type="range"
        min={min}
        max={max}
        value={hydration}
        onChange={handleSlider}
        aria-label="Hydration slider"
      />

      {/* Range labels */}
      <div className="flex justify-between text-xs text-warm-300">
        <span>{min}%</span>
        <span>{max}%</span>
      </div>
    </div>
  )
}
