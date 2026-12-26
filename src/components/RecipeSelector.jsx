import { useEffect, useRef } from 'react'
import { describeRecipe } from '../lib/ingredients'
import { CheckIcon, ChevronUpDownIcon, CloseIcon } from './Icons'

/**
 * Phones: a labelled pop-up button that opens a bottom sheet, so all six
 * recipes are readable at once instead of hiding in a sideways scroller.
 * Wider screens: the same recipes stay open as a two-column grid.
 */
export default function RecipeSelector({ recipes, selectedRecipe, onSelect }) {
  const dialogRef = useRef(null)
  const titleRef = useRef(null)
  const close = () => dialogRef.current?.close()

  // Wider screens hide the sheet. If it were still open then (a phone turned
  // sideways), it would be an invisible modal that blocks the whole page.
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 48rem)')
    const closeIfWide = () => { if (wide.matches) dialogRef.current?.close() }
    wide.addEventListener('change', closeIfWide)
    return () => wide.removeEventListener('change', closeIfWide)
  }, [])

  function open() {
    dialogRef.current?.showModal()
    // showModal() focuses the first button, and iOS then draws a focus ring
    // around Close. The title is the better start for screen readers anyway.
    titleRef.current?.focus()
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        aria-label={`Recipe: ${selectedRecipe.name}. Change recipe`}
        className="flex min-h-14 w-full items-center justify-between gap-2 rounded-2xl
                   bg-field-well px-4 text-left short:min-h-13 md:hidden"
      >
        <span className="min-w-0">
          <span className="block text-sm leading-4 font-medium text-field-soft">Recipe</span>
          <span
            className={`block leading-6 font-bold tracking-tight ${
              selectedRecipe.name.length > 18 ? 'text-lg' : 'text-xl'
            }`}
          >
            {selectedRecipe.name}
          </span>
        </span>
        <ChevronUpDownIcon className="size-6 shrink-0" />
      </button>

      <div className="hidden md:block">
        <p id="recipe-label" className="mb-2 leading-5 font-semibold">Recipe</p>
        <div role="group" aria-labelledby="recipe-label" className="grid grid-cols-2 gap-2">
          {recipes.map(recipe => {
            const isSelected = recipe.id === selectedRecipe.id
            return (
              <button
                key={recipe.id}
                type="button"
                aria-pressed={isSelected}
                title={describeRecipe(recipe)}
                onClick={() => onSelect(recipe)}
                className={`min-h-12 rounded-xl px-4 py-2 text-left leading-tight font-semibold text-balance
                            transition-colors duration-150 ${
                              isSelected
                                ? 'bg-solid text-on-solid'
                                : 'bg-field-well/45 text-field-ink hover:bg-field-well'
                            }`}
              >
                {recipe.name}
              </button>
            )
          })}
        </div>
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="recipe-picker-title"
        // A click on the dialog element itself is a click on its backdrop.
        onClick={e => { if (e.target === e.currentTarget) close() }}
        className="picker mx-0 mt-auto mb-0 max-h-[90dvh] w-full max-w-none overflow-y-auto
                   overscroll-contain rounded-t-3xl bg-sheet text-ink md:hidden"
      >
        <div className="px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="mb-3 flex items-center justify-between pl-3">
            <h2
              id="recipe-picker-title"
              ref={titleRef}
              tabIndex={-1}
              className="text-xl font-bold tracking-tight outline-none"
            >
              Choose a recipe
            </h2>
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              // 44px to tap, 32px to look at, flush with the rows' right edge.
              className="-mr-1.5 grid size-11 place-items-center rounded-full"
            >
              <span className="grid size-8 place-items-center rounded-full bg-line">
                <CloseIcon className="size-4" />
              </span>
            </button>
          </div>
          <ul>
            {recipes.map(recipe => {
              const isSelected = recipe.id === selectedRecipe.id
              return (
                <li key={recipe.id}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => { onSelect(recipe); close() }}
                    className={`flex min-h-17 w-full items-center gap-3 rounded-2xl px-3 py-2
                                text-left ${isSelected ? 'bg-solid text-on-solid' : 'active:bg-sheet-tint'}`}
                  >
                    <span className="flex-1">
                      <span className="block text-lg leading-snug font-semibold">
                        {recipe.name}
                      </span>
                      <span
                        className={`block text-[0.9375rem] leading-snug ${
                          isSelected ? '' : 'text-ink-soft'
                        }`}
                      >
                        {describeRecipe(recipe)}
                      </span>
                    </span>
                    {isSelected && <CheckIcon />}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </dialog>
    </>
  )
}
