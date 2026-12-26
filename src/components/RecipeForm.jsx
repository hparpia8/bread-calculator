import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { NAME_LIMIT, emptyRow, previewForm, readForm, toForm } from '../lib/customRecipes'
import { formatPercent } from '../lib/ingredients'
import { CloseIcon, PlusIcon } from './Icons'

// iPhone Safari only: false in a tab, true from the Home Screen, absent elsewhere.
const inIphoneTab = () => window.navigator.standalone === false

/**
 * One ingredient: its name, its amount and, under the name, what that comes to
 * as a baker's percentage. A message takes the percentage's place when needed.
 */
function IngredientRow({ row, percentage, error, note, onChange, onRemove }) {
  const messageId = `${row.id}-message`
  const label = row.name.trim() || 'new ingredient'
  const message = error?.name ?? error?.amount
  return (
    <li className="flex items-center gap-2 border-b border-line">
      <label className="flex min-h-16 min-w-0 flex-1 flex-col justify-center py-1.5">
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
          className="w-full rounded-sm bg-transparent text-lg leading-snug font-semibold
                     outline-offset-4 placeholder:font-medium placeholder:text-ink-soft"
        />
        <span
          id={messageId}
          className={`min-h-5 text-[0.9375rem] leading-5 ${message ? 'font-medium text-danger' : 'text-ink-soft'}`}
        >
          {message ?? (percentage === null ? note : `${formatPercent(percentage)}%`)}
        </span>
      </label>
      <input
        type="text"
        inputMode="decimal"
        enterKeyHint="next"
        autoComplete="off"
        value={row.amount}
        onChange={e => onChange({ ...row, amount: e.target.value })}
        onFocus={e => e.currentTarget.select()}
        placeholder="0"
        maxLength={9}
        aria-label={`Amount of ${label}`}
        aria-invalid={error?.amount ? true : undefined}
        aria-describedby={messageId}
        className={`h-12 w-24 shrink-0 rounded-xl border bg-transparent px-3 text-right text-xl font-bold
                    placeholder:font-medium placeholder:text-ink-soft ${
                      error?.amount ? 'border-danger' : 'border-ink-soft'
                    }`}
      />
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${label}`}
          className="-mr-2 grid size-11 shrink-0 place-items-center rounded-full text-ink-soft
                     hover:bg-sheet-tint active:bg-sheet-tint"
        >
          <CloseIcon className="size-4" />
        </button>
      ) : (
        <span className="-mr-2 w-11 shrink-0" />
      )}
    </li>
  )
}

function AddRowButton({ children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="-ml-2 flex min-h-12 items-center gap-2 rounded-xl px-2 font-semibold
                 hover:bg-sheet-tint active:bg-sheet-tint"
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
 * Add a recipe, or change or delete one of your own. Amounts are copied from
 * the recipe as written; grams and baker's percentages both work, because only
 * their share of the flour counts.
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

  const { total, percentageOf } = previewForm(form)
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
      `[data-group="${group}"] > button`,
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
      percentage={percentageOf(row)}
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
      onCancel={e => { e.preventDefault(); handleEscape() }}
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
          className="flex min-h-0 flex-1 flex-col gap-7 overflow-y-auto overscroll-contain px-4 pt-5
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
            <p className="mt-3 text-pretty text-ink-soft">
              Copy the amounts in grams. Percentages work too, with flour as 100.
            </p>
            {!saved && inIphoneTab() && (
              <p className="mt-2 text-pretty text-ink-soft">
                Recipes stay in the place you add them. Add this page to your Home Screen and open it
                from there first, because Safari can clear a tab’s recipes after a week without a visit.
              </p>
            )}
          </div>

          <section aria-labelledby="form-flour" data-group="flours">
            <h3 id="form-flour" className="font-semibold text-ink-soft">Flour</h3>
            <ul>{rowsOf('flours')}</ul>
            <AddRowButton onClick={() => addTo('flours')}>Add flour</AddRowButton>
          </section>

          <section aria-labelledby="form-water">
            <h3 id="form-water" className="font-semibold text-ink-soft">Water, adjusted with the slider</h3>
            <ul>
              <IngredientRow
                row={form.water}
                percentage={percentageOf(form.water)}
                error={errors[form.water.id]}
                note="Leave empty if there’s none"
                onChange={water => setForm(f => ({ ...f, water }))}
              />
            </ul>
          </section>

          <section aria-labelledby="form-others" data-group="others">
            <h3 id="form-others" className="font-semibold text-ink-soft">Everything else</h3>
            <ul>{rowsOf('others')}</ul>
            <AddRowButton onClick={() => addTo('others')}>Add ingredient</AddRowButton>
          </section>

          <p className="flex items-baseline justify-between border-t-2 border-ink pt-3 pr-11 text-lg font-semibold">
            Total
            <output className="text-xl font-bold">{total > 0 ? total : '–'}</output>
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
        </div>
      </form>
    </dialog>
  )
}
