const modes = [
  { value: 'flour', label: 'By Flour' },
  { value: 'dough', label: 'By Dough Weight' },
];

export default function InputModeToggle({ inputMode, onToggle }) {
  return (
    <div className="flex rounded-lg bg-warm-100 p-1">
      {modes.map(mode => (
        <button
          key={mode.value}
          onClick={() => onToggle(mode.value)}
          className={`flex-1 min-h-[44px] text-sm font-medium rounded-md transition-colors ${
            inputMode === mode.value
              ? 'bg-white text-rye shadow-sm'
              : 'text-rye/50'
          }`}
        >
          {mode.label}
        </button>
      ))}
    </div>
  );
}
