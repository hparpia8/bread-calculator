import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { NAME_LIMIT, emptyRow, readForm, toForm, totalOf, volumeNote } from '../lib/customRecipes'
import { UNITS } from '../lib/measures'
import { ChevronUpDownIcon, CloseIcon, PlusIcon } from './Icons'

// iPhone Safari only: false in a tab, true from the Home Screen, absent elsewhere.
const inIphoneTab = () => window.navigator.standalone === false

/**
 * One ingredient: name, amount and unit. The line under it only appears when
 * there is something to say: a problem, or what a cup or spoon comes to in grams.
 */
function IngredientRow({ row, error, onChange, onRemove }) {
  const messageId = `${row.id}-message`
  const label = row.name.trim() || 'new ingredient'
  const problem = error?.name ?? error?.amount
  const message = problem ?? volumeNote(row)
  return (
    <li className="border-b border-line py-2">
      <div className="flex items-center gap-2">
        <input
          type="text"
          aria-label="Ingredient name"
          value={row.name}
          onChange={e => onChange({ ...row, name: e.target.value })}
          placeholder="Ingredient"
          maxLength={NAME_LIMIT}
          enterKeyHint="next"
          autoComplete="off"
          aria-invalid={error?.name ? true : undefined}
          aria-describedby={messageId}
          className="h-12 min-w-0 flex-1 rounded-lg bg-transparent text-lg font-semibold text-ellipsis
                     placeholder:font-medium placeholder:text-ink-soft"
        />
        <div
          className={`flex h-12 shrink-0 items-stretch rounded-xl border ${
            error?.amount ? 'border-danger' : 'border-ink-soft'
          }`}
        >
          <input
            type="text"
            // The number pad has no slash, which "1 1/2 cups" needs.
            inputMode={row.unit === 'g' || row.unit === 'ml' ? 'decimal' : 'text'}
            enterKeyHint="next"
            autoComplete="off"
            value={row.amount}
            onChange={e => onChange({ ...row, amount: e.target.value })}
            onFocus={e => e.currentTarget.select()}
            placeholder="0"
            maxLength={12}
            aria-label={`Amount of ${label}`}
            aria-invalid={error?.amount ? true : undefined}
            aria-describedby={messageId}
            className="w-18 rounded-l-xl bg-transparent pr-1 pl-2 text-right text-lg font-bold
                       placeholder:font-medium placeholder:text-ink-soft"
          />
          <span className="relative flex">
            <select
              aria-label={`Unit for ${label}`}
              value={row.unit}
              onChange={e => onChange({ ...row, unit: e.target.value })}
              className="w-17 appearance-none rounded-r-xl bg-transparent pr-5 pl-1 text-base text-ink-soft"
            >
              {UNITS.map(unit => <option key={unit}>{unit}</option>)}
            </select>
            <ChevronUpDownIcon className="pointer-events-none absolute top-1/2 right-1.5 size-4 -translate-y-1/2 text-ink-soft" />
          </span>
        </div>
        {onRemove ? (
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${label}`}
            className="-mr-3 -ml-1.5 grid size-11 shrink-0 place-items-center rounded-full text-ink-soft
                       hover:bg-sheet-tint active:bg-sheet-tint"
          >
            <CloseIcon className="size-4" />
          </button>
        ) : (
          <span className="-mr-3 -ml-1.5 w-11 shrink-0" />
        )}
      </div>
      <p
        id={messageId}
        className={`text-right text-[0.9375rem] leading-5 empty:hidden pr-10 ${
          problem ? 'font-medium text-danger' : 'text-ink-soft'
        }`}
      >
        {message}
      </p>
    </li>
  )
}

function AddRowButton({ children, onClick, ...rest }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-sheet-tint px-2
                 font-semibold active:bg-line"
      {...rest}
    >
      <PlusIcon className="size-5" />
      {children}
    </button>
  )
}

/** A question asked in place, instead of a second window over this one. */
function Confirm({ question, yes, no, onYes, onNo }) {
  const noRef = useRef(null)
  useEffect(() => { noRef.current?.focus() }, [])
  return (
    <div role="group" aria-label={question} className="rounded-2xl bg-sheet-tint p-4">
      <p className="font-semibold wrap-anywhere">{question}</p>
      <div className="mt-3 flex gap-2">
        <button
          ref={noRef}
          type="button"
          onClick={onNo}
          className="min-h-12 flex-1 rounded-xl border border-ink-soft px-3 font-semibold"
        >
          {no}
        </button>
        <button
          type="button"
          onClick={onYes}
          className="min-h-12 flex-1 rounded-xl bg-danger px-3 font-bold text-sheet"
        >
          {yes}
        </button>
      </div>
    </div>
  )
}

/**
 * Add a recipe, or change or delete one of your own. Labels, boxes and messages
 * only: anything that needs explaining goes in one quiet line at the bottom.
 */
export default function RecipeForm({ saved, onSave, onDelete, onClose }) {
  const dialogRef = useRef(null)
  const titleRef = useRef(null)
  const nameRef = useRef(null)
  const [initial] = useState(() => toForm(saved))
  const [form, setForm] = useState(initial)
  // Messages wait for the first try at saving, then follow along.
  const [triedToSave, setTriedToSave] = useState(false)
  const [asking, setAsking] = useState(null) // null | 'discard' | 'delete'
  const [storageFailed, setStorageFailed] = useState(false)

  const total = totalOf(form)
  const errors = triedToSave ? readForm(form).errors : {}

  useEffect(() => {
    dialogRef.current?.showModal()
    // A new recipe starts with its name. An existing one may need anything.
    const start = saved ? titleRef : nameRef
    start.current?.focus()
  }, [saved])

  const close = () => dialogRef.current?.close()

  function requestClose() {
    if (JSON.stringify(form) === JSON.stringify(initial)) close()
    else setAsking('discard')
  }

  // Shows the change at once and moves focus while the tap is still being
  // handled. iPhone only opens the keyboard for a box focused that way.
  function updateThenFocus(update, selector) {
    flushSync(update)
    dialogRef.current?.querySelector(selector)?.focus()
  }

  // The question's own buttons are gone afterwards, so focus needs a new place.
  function stopAsking() {
    updateThenFocus(() => setAsking(null), asking === 'delete' ? '[data-delete]' : 'h2')
  }

  // Esc asks before throwing away what was typed, and takes back a question.
  function handleEscape() {
    if (asking) stopAsking()
    else requestClose()
  }

  function handleSubmit(e) {
    e.preventDefault()
    const { recipe } = readForm(form, saved?.id)
    if (!recipe) {
      updateThenFocus(() => setTriedToSave(true), '[aria-invalid="true"]')
    } else if (onSave(recipe)) {
      close()
    } else {
      setStorageFailed(true)
    }
  }

  function handleDelete() {
    if (onDelete(saved.id)) {
      close()
    } else {
      setAsking(null)
      setStorageFailed(true)
    }
  }

  // Enter goes to the next box, so a half-filled recipe isn't sent off.
  function handleKeyDown(e) {
    if (e.key !== 'Enter' || e.target.tagName !== 'INPUT' || e.nativeEvent.isComposing) return
    e.preventDefault()
    const boxes = [...e.currentTarget.querySelectorAll('input')]
    const next = boxes[boxes.indexOf(e.target) + 1]
    if (next) next.focus()
    else e.target.blur()
  }

  const updateIn = group => row =>
    setForm(f => ({ ...f, [group]: f[group].map(r => (r.id === row.id ? row : r)) }))
  function removeFrom(group, id) {
    // The pressed button is gone, so focus goes to the one that adds a row back.
    updateThenFocus(
      () => setForm(f => ({ ...f, [group]: f[group].filter(r => r.id !== id) })),
      `[data-add="${group}"]`,
    )
  }
  function addTo(group) {
    updateThenFocus(
      () => setForm(f => ({ ...f, [group]: [...f[group], emptyRow()] })),
      `[data-group="${group}"] li:last-child input`,
    )
  }

  const rowsOf = group => form[group].map(row => (
    <IngredientRow
      key={row.id}
      row={row}
      error={errors[row.id]}
      onChange={updateIn(group)}
      onRemove={
        group === 'flours' && form.flours.length === 1 ? undefined : () => removeFrom(group, row.id)
      }
    />
  ))

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="recipe-form-title"
      onClose={onClose}
      // Only the form decides when it closes. Chrome lets a page refuse Esc or
      // Back once, and a second press would close it with everything typed.
      closedby="none"
      onKeyDown={e => {
        if (e.key !== 'Escape' || e.nativeEvent.isComposing) return
        e.preventDefault()
        handleEscape()
      }}
      // For browsers that don't know closedby yet.
      onCancel={e => { e.preventDefault(); requestClose() }}
      className="picker mx-0 mt-auto mb-0 h-[calc(100dvh-env(safe-area-inset-top)-0.75rem)] max-h-none w-full
                 max-w-none overflow-hidden rounded-t-3xl bg-sheet text-ink
                 md:m-auto md:h-fit md:max-w-xl md:rounded-3xl"
    >
      <form
        noValidate
        onSubmit={handleSubmit}
        onKeyDown={handleKeyDown}
        className="flex h-full flex-col md:h-auto md:max-h-[85dvh]"
      >
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 border-b border-line px-4 py-2.5">
          <button
            type="button"
            onClick={requestClose}
            className="-ml-2 min-h-11 justify-self-start rounded-xl px-2 text-lg font-medium"
          >
            Cancel
          </button>
          <h2
            id="recipe-form-title"
            ref={titleRef}
            tabIndex={-1}
            className="text-lg font-bold tracking-tight outline-none"
          >
            {saved ? 'Edit recipe' : 'Add recipe'}
          </h2>
          <button
            type="submit"
            className="min-h-11 justify-self-end rounded-xl bg-solid px-5 text-lg font-bold text-on-solid"
          >
            Save
          </button>
        </div>

        {(asking === 'discard' || storageFailed) && (
          <div className="flex flex-col gap-3 border-b border-line px-4 py-3">
            {storageFailed && (
              <p role="alert" className="font-medium text-danger">
                The change wasn’t saved. This browser’s storage is full or blocked, or a newer version
                of the app has used it. Free up space, leave private browsing or update the app, then
                try again.
              </p>
            )}
            {asking === 'discard' && (
              <Confirm
                question="Leave without saving?"
                yes="Leave"
                no="Keep editing"
                onYes={close}
                onNo={stopAsking}
              />
            )}
          </div>
        )}

        <div
          className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain px-4 pt-5
                     pb-[max(2rem,env(safe-area-inset-bottom))] max-md:has-[input:focus]:pb-[45dvh] md:px-6"
        >
          <div>
            <label className="block">
              <span className="font-semibold">Recipe name</span>
              <input
                ref={nameRef}
                type="text"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                maxLength={NAME_LIMIT}
                enterKeyHint="next"
                autoComplete="off"
                aria-invalid={errors.name ? true : undefined}
                aria-describedby="recipe-name-message"
                className={`mt-1.5 h-13 w-full rounded-xl border bg-transparent px-3.5 text-xl font-bold ${
                  errors.name ? 'border-danger' : 'border-ink-soft'
                }`}
              />
            </label>
            <p id="recipe-name-message" className="mt-1.5 font-medium text-danger empty:hidden">
              {errors.name}
            </p>
          </div>

          <div>
            <ul aria-label="Flour" data-group="flours">{rowsOf('flours')}</ul>
            <ul aria-label="Water">
              <IngredientRow
                row={form.water}
                error={errors[form.water.id]}
                onChange={water => setForm(f => ({ ...f, water }))}
              />
            </ul>
            <ul aria-label="Other ingredients" data-group="others">{rowsOf('others')}</ul>
            <div className="mt-3 flex gap-2">
              <AddRowButton data-add="flours" aria-label="Add flour" onClick={() => addTo('flours')}>Flour</AddRowButton>
              <AddRowButton data-add="others" aria-label="Add ingredient" onClick={() => addTo('others')}>Ingredient</AddRowButton>
            </div>
          </div>

          <p className="flex items-baseline justify-between text-lg font-semibold">
            Total
            <output className="text-xl font-bold">{total > 0 ? `${total} g` : '–'}</output>
          </p>

          {saved && (
            asking === 'delete' ? (
              <Confirm
                question={`Delete ${saved.name}? This can’t be undone.`}
                yes="Delete"
                no="Keep it"
                onYes={handleDelete}
                onNo={stopAsking}
              />
            ) : (
              <button
                type="button"
                data-delete
                onClick={() => setAsking('delete')}
                className="min-h-12 rounded-xl border border-danger font-semibold text-danger"
              >
                Delete recipe
              </button>
            )
          )}

          <div className="text-[0.9375rem] text-pretty text-ink-soft">
            <p>You can adjust the water later with the slider.</p>
            {!saved && inIphoneTab() && (
              <p className="mt-1">To keep your recipes, add this app to your Home Screen first.</p>
            )}
          </div>
        </div>
      </form>
    </dialog>
  )
}
