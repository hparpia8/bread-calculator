import { useEffect, useMemo, useState } from 'react'
import { calcFromDoughWeight, calcFromFlour, resolveIngredients } from './lib/calculator'
import { STORAGE_KEY, deleteRecipe, loadRecipes, saveRecipe, toRecipe } from './lib/customRecipes'
import { adjustWater, currentWater } from './lib/water'
import RecipeForm from './components/RecipeForm'
import { keepWeighed } from './lib/weighed'
import RecipeSelector from './components/RecipeSelector'
import InputModeToggle from './components/InputModeToggle'
import PrimaryInput from './components/PrimaryInput'
import HydrationControl from './components/HydrationControl'
import DoughBand from './components/DoughBand'
import ResultsDisplay from './components/ResultsDisplay'
import UpdatePrompt from './components/UpdatePrompt'
import { WheatIcon } from './components/Icons'

// Eagerly import all recipe JSON files, sorted by explicit `order`
// so display sequence is deterministic across platforms and builds.
const recipeModules = import.meta.glob('./data/recipes/*.json', { eager: true })
const builtInRecipes = Object.values(recipeModules)
  .map(m => m.default ?? m)
  .sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity))

function App() {
  const [savedRecipes, setSavedRecipes] = useState(loadRecipes)
  const ownRecipes = useMemo(() => savedRecipes.map(toRecipe), [savedRecipes])
  const [selectedId, setSelectedId] = useState(builtInRecipes[0].id)
  const selectedRecipe =
    [...ownRecipes, ...builtInRecipes].find(r => r.id === selectedId) ?? builtInRecipes[0]
  // What the form is open for: null when closed, {} for a new recipe,
  // { saved } to change one.
  const [formFor, setFormFor] = useState(null)
  const [inputMode, setInputMode] = useState('flour') // 'flour' | 'dough'
  const [inputValue, setInputValue] = useState('')
  const [adjustedWater, setAdjustedWater] = useState(null)
  const hydration = currentWater(selectedRecipe, adjustedWater)
  // Ingredient id -> the grams it was ticked at.
  const [weighed, setWeighed] = useState({})

  function handleRecipeSelect(recipe) {
    // Tapping the current one just closes the sheet; it keeps the water setting.
    if (recipe.id === selectedRecipe.id) return
    setWeighed({})
    setSelectedId(recipe.id)
    setAdjustedWater(null)
  }

  // Another tab changed the list. Without this, an edit here could undo it.
  useEffect(() => {
    // The key is null when all of the site's storage was cleared.
    const reload = e => {
      if (e.key === STORAGE_KEY || e.key === null) setSavedRecipes(loadRecipes())
    }
    window.addEventListener('storage', reload)
    return () => window.removeEventListener('storage', reload)
  }, [])

  // Both return false when the change wasn't stored.
  function handleRecipeSave(saved) {
    const next = saveRecipe(saved)
    if (!next) return false
    setSavedRecipes(next)
    // An edit leaves the batch being weighed alone: ticks and the water setting
    // drop out by themselves where the edit changed them.
    if (!formFor.saved) handleRecipeSelect(saved)
    return true
  }

  function handleRecipeDelete(id) {
    const next = deleteRecipe(id)
    if (!next) return false
    if (id === selectedRecipe.id) handleRecipeSelect(builtInRecipes[0])
    setSavedRecipes(next)
    return true
  }

  // Derived, recomputed on every render
  const numericInput = Number(inputValue)
  const hasValidInput = inputValue !== '' && numericInput > 0

  const results = hasValidInput
    ? inputMode === 'flour'
      ? calcFromFlour(numericInput, selectedRecipe, hydration)
      : calcFromDoughWeight(numericInput, selectedRecipe, hydration)
    : null

  // Sum of already-rounded row grams, so the total matches what rows display.
  // Math.round(…*10)/10 only strips float noise; it doesn't re-round.
  const totalGrams = results
    ? Math.round(results.reduce((sum, ing) => sum + ing.grams, 0) * 10) / 10
    : null

  // Without a weight the list still shows the recipe's percentages.
  const ingredients = results ?? resolveIngredients(selectedRecipe, hydration)

  // A tick is gone for good once its amount changes. Adjusting state while
  // rendering makes React start over before anything is shown.
  const stillWeighed = keepWeighed(weighed, ingredients)
  if (stillWeighed !== weighed) setWeighed(stillWeighed)

  const isWeighed = ing => ing.id in stillWeighed

  function handleToggleWeighed(ing) {
    // Unticking stores null, which keepWeighed then drops.
    setWeighed(prev => ({ ...prev, [ing.id]: ing.id in prev ? null : ing.grams }))
  }

  return (
    <>
      <main
        className="flex min-h-dvh flex-col
                   md:grid md:grid-cols-[minmax(21rem,2fr)_auto_minmax(0,3fr)]"
      >
        <div
          className="flex grow flex-col justify-between gap-4 bg-field px-4 pb-3 text-field-ink short:gap-2 short:pb-2
                     pt-[max(0.5rem,env(safe-area-inset-top))] short:pt-[max(0.375rem,env(safe-area-inset-top))]
                     md:sticky md:justify-start md:top-0 md:h-dvh md:gap-[clamp(1.25rem,5dvh,4rem)] md:overflow-y-auto md:p-8 md:pl-[max(2rem,env(safe-area-inset-left))] lg:px-10"
        >
          <header className="flex items-center gap-2.5 md:gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-[0.625rem] bg-solid
                             text-on-solid short:size-8 md:size-10 md:rounded-xl">
              <WheatIcon className="size-6 md:size-7" />
            </span>
            <h1 className="text-lg font-bold tracking-tight md:text-xl">Dough Calculator</h1>
          </header>

          <RecipeSelector
            ownRecipes={ownRecipes}
            builtInRecipes={builtInRecipes}
            selectedRecipe={selectedRecipe}
            onSelect={handleRecipeSelect}
            onAdd={() => setFormFor({})}
            onEdit={id => setFormFor({ saved: savedRecipes.find(r => r.id === id) })}
          />

          <div className="flex flex-col gap-2 short:gap-1 md:gap-4">
            <InputModeToggle inputMode={inputMode} onToggle={setInputMode} />
            <PrimaryInput inputMode={inputMode} value={inputValue} onChange={setInputValue} />
          </div>

          {selectedRecipe.hydrationDefault != null && (
            <HydrationControl
              key={selectedRecipe.id}
              label={selectedRecipe.custom ? 'Water' : 'Hydration'}
              hydration={hydration}
              recipeDefault={selectedRecipe.hydrationDefault}
              min={selectedRecipe.hydrationMin}
              max={selectedRecipe.hydrationMax}
              onChange={value => setAdjustedWater(adjustWater(selectedRecipe, value))}
            />
          )}
        </div>

        <DoughBand ingredients={ingredients} />

        <ResultsDisplay
          recipe={selectedRecipe}
          ingredients={ingredients}
          totalGrams={totalGrams}
          isWeighed={isWeighed}
          onToggleWeighed={handleToggleWeighed}
          onClearWeighed={() => setWeighed({})}
        />
      </main>
      {formFor && (
        <RecipeForm
          saved={formFor.saved}
          onSave={handleRecipeSave}
          onDelete={handleRecipeDelete}
          onClose={() => setFormFor(null)}
        />
      )}
      <UpdatePrompt />
    </>
  )
}

export default App
