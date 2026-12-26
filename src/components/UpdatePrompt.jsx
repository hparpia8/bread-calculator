import { useRegisterSW } from 'virtual:pwa-register/react'
import { CloseIcon } from './Icons'

export default function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW()

  if (!needRefresh) return null

  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 mx-auto
                 flex max-w-md items-center gap-1 rounded-2xl bg-solid py-2 pr-2 pl-5
                 text-on-solid [--ring:var(--on-solid)] shadow-[0_8px_24px_rgb(var(--shade)/0.35)]"
    >
      <span className="flex-1 font-semibold">Update available</span>
      <button
        type="button"
        onClick={() => updateServiceWorker(true)}
        className="min-h-12 rounded-xl bg-on-solid px-5 font-bold text-solid"
      >
        Reload
      </button>
      <button
        type="button"
        onClick={() => setNeedRefresh(false)}
        aria-label="Dismiss update"
        className="grid size-12 place-items-center rounded-xl"
      >
        <CloseIcon className="size-5" />
      </button>
    </div>
  )
}
