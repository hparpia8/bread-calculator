import { useEffect, useRef } from 'react'
import { describeRecipe } from '../lib/ingredients'
import { CheckIcon, ChevronUpDownIcon, CloseIcon, PencilIcon, PlusIcon } from './Icons'

/** One group in the phone sheet. Own recipes get a pencil beside the row. */
function RecipeList({ recipes, selectedId, onSelect, onEdit, labelledBy }) {
  return (
    <ul aria-labelledby={labelledBy}>
      {recipes.map(recipe => {
        const isSelected = recipe.id === selectedId
        return (
          <li key={recipe.id} className="flex items-center gap-1">
            <button
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(recipe)}
              className={`flex min-h-17 min-w-0 flex-1 items-center gap-3 rounded-2xl px-3 py-2
                          text-left ${isSelected ? 'bg-solid text-on-solid' : 'active:bg-sheet-tint'}`}
            >
              <span className="min-w-0 flex-1">
                <span className="block text-lg leading-snug font-semibold wrap-anywhere">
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
            {recipe.custom && (
              <button
                type="button"
                onClick={() => onEdit(recipe.id)}
                aria-label={`Edit ${recipe.name}`}
                className="grid size-12 shrink-0 place-items-center rounded-full text-ink-soft active:bg-sheet-tint"
              >
                <PencilIcon className="size-5" />
              </button>
            )}
          </li>
        )
      })}
    </ul>
  )
}

/**
 * Phones: a labelled pop-up button that opens a bottom sheet, so every recipe
 * is readable at once instead of hiding in a sideways scroller.
 * Wider screens: the same recipes stay open as a two-column grid.
 * Own recipes come first, and Add recipe is always in view.
 */
export default function RecipeSelector({
  ownRecipes,
  builtInRecipes,
  selectedRecipe,
  onSelect,
  onAdd,
  onEdit,
}) {
  const dialogRef = useRef(null)
  const titleRef = useRef(null)
  const close = () => dialogRef.current?.close()
  // Every choice in the sheet also closes it.
  const thenClose = action => value => { close(); action(value) }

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
            className={`block truncate leading-6 font-bold tracking-tight ${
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
          {[...ownRecipes, ...builtInRecipes].map(recipe => {
            const isSelected = recipe.id === selectedRecipe.id
            return (
              <div key={recipe.id} className={`relative flex ${isSelected ? 'text-on-solid' : ''}`}>
                <button
                  type="button"
                  aria-pressed={isSelected}
                  title={describeRecipe(recipe)}
                  onClick={() => onSelect(recipe)}
                  className={`min-h-12 min-w-0 flex-1 rounded-xl py-2 pl-4 text-left leading-tight
                              font-semibold text-balance wrap-anywhere transition-colors duration-150 ${
                                recipe.custom ? 'pr-12' : 'pr-4'
                              } ${
                                isSelected
                                  ? 'bg-solid'
                                  : 'bg-field-well/45 text-field-ink hover:bg-field-well'
                              }`}
                >
                  {recipe.name}
                </button>
                {recipe.custom && (
                  <button
                    type="button"
                    onClick={() => onEdit(recipe.id)}
                    aria-label={`Edit ${recipe.name}`}
                    className={`absolute top-1/2 right-0.5 grid size-11 -translate-y-1/2 place-items-center rounded-xl
                                focus-visible:-outline-offset-3 ${isSelected ? '[--ring:var(--on-solid)]' : ''}`}
                  >
                    <PencilIcon className="size-5" />
                  </button>
                )}
              </div>
            )
          })}
          <button
            type="button"
            onClick={onAdd}
            className="flex min-h-12 items-center gap-2 rounded-xl border-2 border-field-well px-3.5 py-2
                       leading-tight font-semibold transition-colors duration-150 hover:bg-field-well"
          >
            <PlusIcon className="size-5 shrink-0" />
            Add recipe
          </button>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="recipe-picker-title"
        // A click on the dialog element itself is a click on its backdrop.
        onClick={e => { if (e.target === e.currentTarget) close() }}
        className="picker mx-0 mt-auto mb-0 max-h-none w-full max-w-none overflow-hidden
                   rounded-t-3xl bg-sheet text-ink md:hidden"
      >
        <div className="flex max-h-[90dvh] flex-col">
          <div className="flex items-center justify-between px-4 pt-4 pb-3 pl-7">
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

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-3">
            {ownRecipes.length > 0 && (
              <>
                <h3 id="own-recipes" className="px-3 pb-1 font-semibold text-ink-soft">Yours</h3>
                <RecipeList
                  recipes={ownRecipes}
                  selectedId={selectedRecipe.id}
                  onSelect={thenClose(onSelect)}
                  onEdit={thenClose(onEdit)}
                  labelledBy="own-recipes"
                />
                <h3 id="built-in-recipes" className="px-3 pt-5 pb-1 font-semibold text-ink-soft">
                  Built in
                </h3>
              </>
            )}
            <RecipeList
              recipes={builtInRecipes}
              selectedId={selectedRecipe.id}
              onSelect={thenClose(onSelect)}
              labelledBy={ownRecipes.length > 0 ? 'built-in-recipes' : 'recipe-picker-title'}
            />
          </div>

          <div className="border-t border-line px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <button
              type="button"
              onClick={thenClose(onAdd)}
              className="flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl bg-sheet-tint
                         text-lg font-semibold active:bg-line"
            >
              <PlusIcon className="size-5" />
              Add recipe
            </button>
          </div>
        </div>
      </dialog>
    </>
  )
}
