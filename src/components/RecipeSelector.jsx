import { useRef } from 'react'
import { describeRecipe } from '../lib/ingredients'
import { CheckIcon, ChevronDownIcon, CloseIcon } from './Icons'

/**
 * Phones: one outlined, labelled field that opens a bottom sheet, so all six
 * recipes are readable at once instead of hiding in a sideways scroller.
 * Wider screens: the same recipes stay open as a two-column grid.
 */
export default function RecipeSelector({ recipes, selectedRecipe, onSelect }) {
  const dialogRef = useRef(null)
  const close = () => dialogRef.current?.close()

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        aria-haspopup="dialog"
        aria-label={`Recipe: ${selectedRecipe.name}. Change recipe`}
        className="flex min-h-14 w-full items-center justify-between gap-2 rounded-2xl border-2
                   border-field-ink bg-sheet px-3.5 text-left transition-colors duration-150
                   active:bg-sheet-tint short:min-h-13 md:hidden"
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
        <ChevronDownIcon className="size-6 shrink-0" />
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
        <div className="px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-between pb-1 pl-3">
            <h2 id="recipe-picker-title" className="text-xl font-bold tracking-tight">
              Choose a recipe
            </h2>
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              className="grid size-12 place-items-center rounded-full"
            >
              <CloseIcon />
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
