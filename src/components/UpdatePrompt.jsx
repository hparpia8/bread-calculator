import { useRegisterSW } from 'virtual:pwa-register/react'

export default function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW()

  if (!needRefresh) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50
                 flex items-center gap-3 px-4 py-3 rounded-xl
                 bg-rye text-cream shadow-lg max-w-md w-[calc(100%-2rem)]"
      style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))' }}
    >
      <span className="text-sm font-medium flex-1">Update available</span>
      <button
        onClick={() => updateServiceWorker(true)}
        className="text-sm font-semibold px-3 py-1.5 rounded-md bg-cream text-rye"
      >
        Reload
      </button>
      <button
        onClick={() => setNeedRefresh(false)}
        className="text-sm text-cream/70 px-2 py-1.5"
        aria-label="Dismiss update"
      >
        ✕
      </button>
    </div>
  )
}
