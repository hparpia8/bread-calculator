/**
 * The baker's own recipes: reading the form, turning it into the recipe shape
 * the calculator uses, and keeping it in this device's localStorage. No React.
 *
 * A saved recipe keeps its amounts in grams. Percentages are worked out from
 * them, so baker's percentages (100, 78) entered as grams work too.
 *
 *   { id, name, flours: [row], water: row | null, others: [row] }
 *
 * A row is { id, name, amount }, plus `entered: { amount, unit }` when that
 * isn't what was typed ("1 1/2" cups), so that editing shows it the same again.
 */

import { UNITS, toGrams } from './measures'

export const STORAGE_KEY = 'dough-calculator:recipes'
const VERSION = 1

export const NAME_LIMIT = 40

// Not crypto.randomUUID(), which is missing on plain http, such as a phone
// opening the dev server.
const newId = () => Array.from(crypto.getRandomValues(new Uint32Array(4)), n => n.toString(36)).join('-')

/* ---------- Amounts ---------- */

const FRACTIONS = {
  '¼': '1/4', '½': '1/2', '¾': '3/4', '⅓': '1/3', '⅔': '2/3', '⅛': '1/8', '⅜': '3/8', '⅝': '5/8', '⅞': '7/8',
}

/**
 * What someone typed, as a number. Empty or zero is null, nonsense is NaN.
 * "1,000" is a thousand, "1,5" is one and a half, and so is "1 1/2" or "1½".
 * The row's own unit may follow the number. Any other makes it nonsense, or
 * "200 g" beside "cup" would be 200 cups.
 */
export function parseAmount(text, unit = 'g') {
  const cleaned = String(text)
    .replace(/[¼½¾⅓⅔⅛⅜⅝⅞]/g, sign => ` ${FRACTIONS[sign]}`)
    .replace('⁄', '/')
    .trim()
    .replace(new RegExp(`\\s*${unit}s?$`, 'i'), '')
  if (cleaned === '') return null

  const fraction = /^(?:(\d+)[\s-]+)?(\d+)\s*\/\s*(\d+)$/.exec(cleaned)
  if (fraction) {
    const [, whole = 0, top, bottom] = fraction.map(part => part && Number(part))
    return bottom === 0 ? NaN : whole + top / bottom || null
  }

  const plain = /^[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(cleaned)
    ? cleaned.replaceAll(',', '')
    : cleaned.replace(',', '.')
  if (!/^(\d+\.?\d*|\.\d+)$/.test(plain)) return NaN
  return Number(plain) || null
}

const sum = rows => rows.reduce((total, row) => total + row.amount, 0)

/* ---------- Form ---------- */

export const emptyRow = () => ({ id: newId(), name: '', amount: '', unit: 'g' })

// Starting rows may stay empty: nobody has to delete "Salt" to leave it out.
const startingRow = name => ({ ...emptyRow(), name, startedAs: name })

/** Form state for a new recipe, or for changing a saved one. */
export function toForm(saved) {
  if (!saved) {
    return {
      name: '',
      flours: [startingRow('Flour')],
      water: startingRow('Water'),
      others: [startingRow('Salt'), startingRow('Instant yeast')],
    }
  }
  const asText = ({ id, name, amount, entered }) => ({
    id,
    name,
    ...(UNITS.includes(entered?.unit) && typeof entered.amount === 'string'
      ? { amount: entered.amount, unit: entered.unit }
      : { amount: String(amount), unit: 'g' }),
  })
  return {
    name: saved.name,
    flours: saved.flours.map(asText),
    water: saved.water ? asText(saved.water) : startingRow('Water'),
    others: saved.others.map(asText),
  }
}

const UNKNOWN_VOLUME = 'Use grams for this one'

// `canRemove` is false for the water and an only flour. The form has no remove
// button for them, so they may be left empty under any name.
function checkRow(row, canRemove) {
  const name = row.name.trim()
  const amount = parseAmount(row.amount, row.unit)
  if (Number.isNaN(amount)) return { error: { amount: 'Use a number, like 320 or 1.5' } }
  if (amount === null) {
    const untouched = !canRemove || name === '' || name === row.startedAs
    return untouched ? {} : { error: { amount: 'Add an amount, or remove this row' } }
  }
  if (name === '') return { error: { name: 'Name this ingredient' } }
  const grams = toGrams(amount, row.unit, name)
  if (grams === null) return { error: { amount: UNKNOWN_VOLUME } }
  const typed = row.amount.trim()
  const entered = (row.unit !== 'g' || typed !== String(grams)) && { entered: { amount: typed, unit: row.unit } }
  return { row: { id: row.id, name, amount: grams, ...entered } }
}

/**
 * Check the form. `errors` holds messages by row id, plus `name` for the
 * recipe's own name. `recipe` is only set when there are none.
 */
export function readForm(form, id = newId()) {
  const errors = {}
  const read = (rows, canRemove = true) => rows.flatMap(row => {
    const checked = checkRow(row, canRemove)
    if (checked.error) errors[row.id] = checked.error
    return checked.row ?? []
  })

  const name = form.name.trim()
  if (name === '') errors.name = 'Give your recipe a name'

  const flours = read(form.flours, form.flours.length > 1)
  const [water = null] = read([form.water], false)
  const others = read(form.others)

  const firstFlour = form.flours[0]
  if (flours.length === 0 && !form.flours.some(row => errors[row.id])) {
    errors[firstFlour.id] = { amount: 'Add the flour amount' }
  }

  if (Object.keys(errors).length > 0) return { errors, recipe: null }
  return { errors, recipe: { id, name, flours, water, others } }
}

/**
 * A row's grams while typing. Null when there is no number yet, or when it is a
 * volume of something without a known weight.
 */
export function gramsOf(row) {
  const amount = parseAmount(row.amount, row.unit)
  return amount ? toGrams(amount, row.unit, row.name) : null
}

/** What stands under a row that isn't in grams: its grams, or a request for them. */
export function volumeNote(row) {
  if (row.unit === 'g' || !parseAmount(row.amount, row.unit) || row.name.trim() === '') return null
  const grams = gramsOf(row)
  return grams === null ? UNKNOWN_VOLUME : `${grams} g`
}

export function totalOf(form) {
  const total = [...form.flours, form.water, ...form.others]
    .reduce((all, row) => all + (gramsOf(row) ?? 0), 0)
  return Math.round(total * 100) / 100
}

/* ---------- Recipe for the calculator ---------- */

function toneFor(name) {
  if (/yeast/i.test(name)) return 'yeast'
  if (/\bsalt\b/i.test(name)) return 'salt'
  if (/\bwater\b/i.test(name)) return 'water'
  if (/levain|starter|poolish|biga/i.test(name)) return 'starter'
  return 'other'
}

/** The water slider keeps the usual 60 to 90 unless the recipe sits outside it. */
function waterRange(percentage) {
  if (percentage >= 60 && percentage <= 90) return [60, 90]
  return [Math.max(0, Math.floor(percentage) - 15), Math.ceil(percentage) + 15]
}

/** A saved recipe in the same shape as the built-in JSON files. */
export function toRecipe(saved) {
  const flourTotal = sum(saved.flours)
  const percentage = row => (row.amount / flourTotal) * 100
  const water = saved.water ? percentage(saved.water) : null
  // Small amounts such as yeast keep a decimal, like the built-in yeast, and so
  // does anything that has one: 2.5 g must not turn into 3.
  const rounding = row =>
    (percentage(row) < 2 || !Number.isInteger(row.amount)) && { precision: 1 }
  const [hydrationMin, hydrationMax] = water === null ? [null, null] : waterRange(water)

  return {
    id: saved.id,
    name: saved.name,
    custom: true,
    hydrationDefault: water,
    hydrationMin,
    hydrationMax,
    ingredients: [
      ...saved.flours.map(row => ({
        id: row.id,
        name: row.name,
        percentage: percentage(row),
        isFlour: true,
        tone: /whole|rye|spelt/i.test(row.name) ? 'grain' : 'flour',
        ...rounding(row),
      })),
      ...(saved.water
        ? [{
            id: saved.water.id,
            name: saved.water.name,
            percentage: water,
            dynamic: true,
            ...rounding(saved.water),
          }]
        : []),
      ...saved.others.map(row => ({
        id: row.id,
        name: row.name,
        percentage: percentage(row),
        tone: toneFor(row.name),
        ...rounding(row),
      })),
    ],
  }
}

/* ---------- Storage ---------- */

const isRow = row =>
  typeof row?.id === 'string' && typeof row.name === 'string'
  && Number.isFinite(row.amount) && row.amount > 0

const isSavedRecipe = recipe =>
  typeof recipe?.id === 'string' && typeof recipe.name === 'string'
  && Array.isArray(recipe.flours) && recipe.flours.length > 0 && recipe.flours.every(isRow)
  && (recipe.water === null || isRow(recipe.water))
  && Array.isArray(recipe.others) && recipe.others.every(isRow)

/**
 * What is stored right now. `entries` is everything in the list, readable or
 * not. `writable` is false when saving would destroy something: storage is
 * blocked, or a newer version of the app wrote it.
 */
function readStorage() {
  let text
  try {
    text = localStorage.getItem(STORAGE_KEY)
  } catch {
    return { entries: [], writable: false }
  }
  if (text === null) return { entries: [], writable: true }
  try {
    const { version, recipes } = JSON.parse(text)
    if (Array.isArray(recipes)) return { entries: recipes, writable: !(version > VERSION) }
  } catch {
    // Not our format. Falls through to the damaged case.
  }
  return { entries: [], writable: true, damaged: text }
}

/** Never throws: blocked or damaged storage reads as no recipes. */
export function loadRecipes() {
  return readStorage().entries.filter(isSavedRecipe)
}

// Reads again first, so a recipe added in another tab isn't lost, and passes on
// entries it can't read instead of dropping them. Returns the new list, or null
// when it wasn't stored.
function change(update) {
  const { entries, writable, damaged } = readStorage()
  if (!writable) return null
  const recipes = update(entries)
  try {
    // Keep a copy of what couldn't be read at all, so it can still be rescued.
    if (damaged) localStorage.setItem(`${STORAGE_KEY}:damaged`, damaged)
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: VERSION, recipes }))
    return recipes.filter(isSavedRecipe)
  } catch {
    return null
  }
}

export function saveRecipe(recipe) {
  return change(entries =>
    entries.some(r => r?.id === recipe.id)
      ? entries.map(r => (r?.id === recipe.id ? recipe : r))
      : [...entries, recipe],
  )
}

export function deleteRecipe(id) {
  return change(entries => entries.filter(r => r?.id !== id))
}
