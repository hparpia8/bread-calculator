import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { calcFromDoughWeight, calcFromFlour } from './calculator.js'
import {
  STORAGE_KEY, deleteRecipe, gramsOf, loadRecipes, parseAmount, readForm, saveRecipe, toForm, toRecipe, totalOf,
  volumeNote,
} from './customRecipes.js'
import saturdayWhite from '../data/recipes/saturday-white.json'

let nextId = 0
const row = (name, amount) => ({ id: `row-${nextId++}`, name, amount })
const formRow = (name, amount) => ({ ...row(name, amount), unit: 'g' })
const recipe = (name, flours, water, others) => ({
  id: name,
  name,
  flours: flours.map(r => row(...r)),
  water: water && row('Water', water),
  others: others.map(r => row(...r)),
})

const focaccia = recipe('Focaccia', [['Bread flour', 400]], 320, [
  ['Salt', 8], ['Instant yeast', 2], ['Olive oil', 20],
])
const shokupan = recipe('Shokupan', [['Bread flour', 340], ['Bread flour (yudane)', 60]], 94, [
  ['Boiling water (yudane)', 60], ['2% milk', 80], ['Egg', 63], ['Salted butter', 30],
  ['Sugar', 40], ['Salt', 5], ['Instant yeast', 5],
])
const bagels = recipe('Bagels', [['White flour', 900]], 450, [
  ['Salt', 20], ['Levain', 200], ['Honey', 40],
])
const ajam = recipe('Ajam', [['All-purpose flour', 500]], null, [
  ['Coconut milk', 400], ['Whole milk', 100],
])

const amounts = saved => [...saved.flours, ...(saved.water ? [saved.water] : []), ...saved.others]
  .map(r => r.amount)
const grams = result => result.map(i => i.grams)

function fakeStorage(overrides = {}) {
  const data = new Map()
  return {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    ...overrides,
  }
}

beforeEach(() => vi.stubGlobal('localStorage', fakeStorage()))
afterEach(() => vi.unstubAllGlobals())

describe('parseAmount', () => {
  it.each([
    ['320', 320], ['1.5', 1.5], ['1,5', 1.5], ['.3', 0.3], ['0,125', 0.125],
    ['1,000', 1000], ['1,250.5', 1250.5], [' 94 g', 94], ['94G', 94],
    ['', null], ['  ', null], ['0', null],
    ['1/2', 0.5], ['1 1/2', 1.5], ['1-1/2', 1.5], ['½', 0.5], ['1½', 1.5], ['2 ¾', 2.75], ['1⁄4', 0.25], ['0/3', null],
  ])('reads %j as %s', (text, expected) => {
    expect(parseAmount(text)).toBe(expected)
  })

  it.each(['abc', '-5', '1e3', '1.2.3', 'Infinity', '1/0', '1/', '1/2/3', '1.5 1/2', '78%', '300 ml', '2 cups'])('rejects %j', text => {
    expect(parseAmount(text)).toBeNaN()
  })
})

describe('toRecipe', () => {
  it.each([focaccia, shokupan, bagels, ajam])('$name gives back its own amounts', saved => {
    const result = toRecipe(saved)
    const flour = saved.flours.reduce((s, r) => s + r.amount, 0)
    expect(grams(calcFromFlour(flour, result, result.hydrationDefault))).toEqual(amounts(saved))
  })

  it('scales to a dough weight', () => {
    const result = toRecipe(shokupan)
    const total = grams(calcFromDoughWeight(1100, result, result.hydrationDefault))
      .reduce((s, g) => s + g, 0)
    expect(Math.abs(total - 1100)).toBeLessThan(2)
  })

  it.each([
    [100, [['Salt', 2.4], ['Instant yeast', 2.5]]],
    [250, [['Honey', 12.5], ['Salt', 5.5], ['Instant yeast', 0.8]]],
  ])('gives decimals back as typed, for %i g of flour', (flour, others) => {
    const saved = recipe('Small', [['Flour', flour]], 65, others)
    const result = toRecipe(saved)
    expect(grams(calcFromFlour(flour, result, result.hydrationDefault))).toEqual(amounts(saved))
  })

  it('typed as percentages, matches the built-in recipe at every weight to 5 kg', () => {
    const typed = toRecipe(recipe('Typed', [['Flour', 100]], 78, [['Salt', 2.2], ['Instant yeast', 0.3]]))
    for (let flour = 1; flour <= 5000; flour++) {
      const [flourOwn, waterOwn, saltOwn, yeastOwn] = grams(calcFromFlour(flour, typed, typed.hydrationDefault))
      const [f, water, salt, yeast] = grams(calcFromFlour(flour, saturdayWhite, 78))
      // Salt was typed with a decimal, so it keeps one. The built-in rounds it.
      const same = flourOwn === f && waterOwn === water && yeastOwn === yeast && Math.abs(saltOwn - salt) < 0.61
      if (!same) throw new Error(`${flour} g: ${[flourOwn, waterOwn, saltOwn, yeastOwn]}`)
    }
  })

  it('keeps the slider at 60 to 90, or moves it around the recipe', () => {
    const range = r => [toRecipe(r).hydrationMin, toRecipe(r).hydrationMax]
    expect(range(focaccia)).toEqual([60, 90])
    expect(range(bagels)).toEqual([35, 65])
    expect(range(shokupan)).toEqual([8, 39])
    expect(range(ajam)).toEqual([null, null])
  })

  it('colours by name, without taking salted butter for salt', () => {
    const tones = Object.fromEntries(toRecipe(shokupan).ingredients.map(i => [i.name, i.tone]))
    expect(tones).toMatchObject({
      'Salt': 'salt', 'Salted butter': 'other', 'Instant yeast': 'yeast', 'Boiling water (yudane)': 'water',
    })
    expect(toRecipe(bagels).ingredients.map(i => i.tone)).toEqual(
      ['flour', undefined, 'salt', 'starter', 'other'],
    )
  })
})

describe('readForm', () => {
  const filled = () => {
    const form = toForm()
    form.name = ' Focaccia '
    form.flours[0].amount = '400'
    form.water.amount = '320'
    return form
  }

  it('leaves out starting rows that stayed empty', () => {
    const { recipe: saved } = readForm(filled(), 'x')
    expect(saved).toMatchObject({ id: 'x', name: 'Focaccia', others: [] })
    expect(saved.flours[0].amount).toBe(400)
  })

  it('opens a saved recipe and reads it back unchanged', () => {
    for (const saved of [focaccia, shokupan, ajam]) {
      expect(readForm(toForm(saved), saved.id).recipe).toEqual(saved)
    }
  })

  it('lets the water be emptied again, which takes away the slider', () => {
    const form = toForm(focaccia)
    form.water.amount = ''
    const { recipe: saved } = readForm(form, 'x')
    expect(saved.water).toBeNull()
    expect(toRecipe(saved).hydrationDefault).toBeNull()
  })

  it('never asks to remove a row that has no remove button', () => {
    const form = filled()
    form.water = formRow('Cold water', '')
    expect(readForm(form).recipe.water).toBeNull()
    form.flours = [formRow('Strong flour', '')]
    expect(readForm(form).errors[form.flours[0].id].amount).toBe('Add the flour amount')
  })

  it('asks for a name and some flour', () => {
    const form = toForm()
    const { errors, recipe: saved } = readForm(form)
    expect(saved).toBeNull()
    expect(errors.name).toBeTruthy()
    expect(errors[form.flours[0].id].amount).toBeTruthy()
  })

  it('points at a row with half of it missing or not a number', () => {
    const form = filled()
    form.others = [formRow('Honey', ''), formRow('', '40'), formRow('Oil', 'some'), formRow('', '')]
    const { errors } = readForm(form)
    expect(errors[form.others[0].id].amount).toBeTruthy()
    expect(errors[form.others[1].id].name).toBeTruthy()
    expect(errors[form.others[2].id].amount).toBeTruthy()
    expect(errors[form.others[3].id]).toBeUndefined()
  })
})

describe('cups and spoons', () => {
  const measured = (name, amount, unit) => ({ id: `m-${nextId++}`, name, amount, unit })
  const form = () => ({
    name: 'Honey loaf',
    flours: [measured('Bread flour', '3 1/2', 'cup')],
    water: measured('Water', '300', 'ml'),
    others: [measured('Salt', '2', 'tsp'), measured('Instant yeast', '1½', 'tsp'), measured('Honey', '40', 'g')],
  })

  it('saves grams, next to what was typed', () => {
    const { recipe: saved } = readForm(form(), 'x')
    expect(amounts(saved)).toEqual([420, 300, 12, 4.5, 40])
    expect(saved.flours[0].entered).toEqual({ amount: '3 1/2', unit: 'cup' })
    expect(saved.others[2]).not.toHaveProperty('entered')
  })

  it('shows the same amounts and units when edited, and saves them unchanged', () => {
    const { recipe: saved } = readForm(form(), 'x')
    const again = toForm(saved)
    expect(again.flours[0]).toMatchObject({ amount: '3 1/2', unit: 'cup' })
    expect(again.others[2]).toMatchObject({ amount: '40', unit: 'g' })
    expect(readForm(again, 'x').recipe).toEqual(saved)
  })

  it('gives the converted grams back at its own flour weight', () => {
    const result = toRecipe(readForm(form(), 'x').recipe)
    expect(grams(calcFromFlour(420, result, result.hydrationDefault))).toEqual([420, 300, 12, 4.5, 40])
  })

  it('shows a fraction of a gram the way it was typed', () => {
    const third = form()
    third.others = [measured('Instant yeast', '1/3', 'g')]
    const { recipe: saved } = readForm(third, 'x')
    expect(toForm(saved).others[0]).toMatchObject({ amount: '1/3', unit: 'g' })
    expect(readForm(toForm(saved), 'x').recipe).toEqual(saved)
  })

  it('weighs out spoons of flour and water as the form showed them', () => {
    const small = form()
    small.flours = [measured('Bread flour', '400', 'g'), measured('Rye flour', '1', 'tbsp')]
    small.water = measured('Water', '1 1/2', 'tsp')
    small.others = []
    const { recipe: saved } = readForm(small, 'x')
    const result = toRecipe(saved)
    expect(amounts(saved)).toEqual([400, 6.6, 7.5])
    expect(grams(calcFromFlour(406.6, result, result.hydrationDefault))).toEqual([400, 6.6, 7.5])
  })

  it('asks for grams when the weight of a cup is not known', () => {
    const unknown = form()
    unknown.others.push(measured('Levain', '1', 'cup'))
    const id = unknown.others.at(-1).id
    expect(volumeNote(unknown.others.at(-1))).toBe('Use grams for this one')
    expect(readForm(unknown).errors).toEqual({ [id]: { amount: 'Use grams for this one' } })
    unknown.others.at(-1).unit = 'g'
    expect(readForm(unknown).recipe).not.toBeNull()
  })

  it('accepts the row\'s own unit behind the number, and no other', () => {
    expect(gramsOf(measured('Water', '300 ml', 'ml'))).toBe(300)
    expect(gramsOf(measured('Bread flour', '1 1/2 cups', 'cup'))).toBe(180)
    const mixedUp = form()
    mixedUp.flours[0].amount = '200 g'
    expect(gramsOf(mixedUp.flours[0])).toBeNull()
    expect(readForm(mixedUp).errors[mixedUp.flours[0].id].amount).toBeTruthy()
  })

  it('follows the name when the ingredient is renamed', () => {
    const flour = measured('Bread flour', '1', 'cup')
    expect(gramsOf({ ...flour, name: 'Whole wheat flour' })).toBe(113)
    expect(gramsOf({ ...flour, name: 'Coconut flour' })).toBeNull()
  })

  it('notes the grams only for a volume with an amount', () => {
    expect(volumeNote(measured('Bread flour', '1 1/2', 'cup'))).toBe('180 g')
    expect(volumeNote(measured('Bread flour', '180', 'g'))).toBeNull()
    expect(volumeNote(measured('Bread flour', '', 'cup'))).toBeNull()
    expect(volumeNote(measured('', '1', 'cup'))).toBeNull()
  })

  it('keeps the number when the unit changes', () => {
    const flour = measured('Flour', '2', 'g')
    expect(gramsOf(flour)).toBe(2)
    expect(gramsOf({ ...flour, unit: 'cup' })).toBe(240)
    expect(gramsOf({ ...flour, unit: 'tbsp' })).toBe(15)
  })

  it('adds up in grams, skipping what is not known', () => {
    const mixed = form()
    mixed.others.push(measured('Levain', '1', 'cup'), measured('Oil', 'x', 'g'))
    expect(totalOf(mixed)).toBe(776.5)
  })

  it('opens recipes saved before there were units, and ignores a damaged unit', () => {
    expect(toForm(shokupan).flours[0]).toMatchObject({ amount: '340', unit: 'g' })
    const damaged = { ...focaccia, water: { ...focaccia.water, entered: { amount: 2, unit: 'bucket' } } }
    expect(toForm(damaged).water).toMatchObject({ amount: '320', unit: 'g' })
  })
})

describe('storage', () => {
  it('adds, changes and deletes', () => {
    saveRecipe(focaccia)
    saveRecipe(bagels)
    saveRecipe({ ...focaccia, name: 'Pan focaccia' })
    expect(loadRecipes().map(r => r.name)).toEqual(['Pan focaccia', 'Bagels'])
    deleteRecipe('Focaccia')
    expect(loadRecipes()).toEqual([bagels])
  })

  it.each(['', 'not json', 'null', '[]', '{"recipes":5}'])('reads %j as no recipes', stored => {
    localStorage.setItem(STORAGE_KEY, stored)
    expect(loadRecipes()).toEqual([])
  })

  it('skips one damaged recipe and keeps the rest', () => {
    const recipes = [focaccia, { ...bagels, flours: [] }, null, { ...ajam, others: [{ name: 'x' }] }]
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, recipes }))
    expect(loadRecipes()).toEqual([focaccia])
  })

  it('keeps entries it cannot read when it saves or deletes', () => {
    const unknown = { id: 'later', name: 'From a later version', steps: [] }
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, recipes: [unknown, null, focaccia] }))
    expect(saveRecipe(bagels)).toEqual([focaccia, bagels])
    expect(deleteRecipe('Focaccia')).toEqual([bagels])
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).recipes).toEqual([unknown, null, bagels])
  })

  it('does not overwrite what a newer version of the app stored', () => {
    const newer = JSON.stringify({ version: 2, recipes: [focaccia] })
    localStorage.setItem(STORAGE_KEY, newer)
    expect(loadRecipes()).toEqual([focaccia])
    expect(saveRecipe(bagels)).toBeNull()
    expect(deleteRecipe('Focaccia')).toBeNull()
    expect(localStorage.getItem(STORAGE_KEY)).toBe(newer)
  })

  it('sets damaged data aside before starting a new list', () => {
    localStorage.setItem(STORAGE_KEY, '{"recipes":[{"na')
    expect(saveRecipe(bagels)).toEqual([bagels])
    expect(localStorage.getItem(`${STORAGE_KEY}:damaged`)).toBe('{"recipes":[{"na')
  })

  it('says so when storage is full or blocked', () => {
    const refuse = () => { throw new Error('QuotaExceededError') }
    vi.stubGlobal('localStorage', fakeStorage({ setItem: refuse }))
    expect(saveRecipe(focaccia)).toBeNull()
    vi.stubGlobal('localStorage', fakeStorage({ getItem: refuse, setItem: refuse }))
    expect(loadRecipes()).toEqual([])
    expect(deleteRecipe('x')).toBeNull()
  })
})
