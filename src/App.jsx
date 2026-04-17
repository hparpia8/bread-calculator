import { useState } from 'react'
import { calcFromFlour, calcFromDoughWeight } from './lib/calculator'
import RecipeSelector from './components/RecipeSelector'
import InputModeToggle from './components/InputModeToggle'
import PrimaryInput from './components/PrimaryInput'
import HydrationControl from './components/HydrationControl'
import ResultsDisplay from './components/ResultsDisplay'
import UpdatePrompt from './components/UpdatePrompt'

// Eagerly import all recipe JSON files, sorted by explicit `order`
// so display sequence is deterministic across platforms and builds.
const recipeModules = import.meta.glob('./data/recipes/*.json', { eager: true })
const recipes = Object.values(recipeModules)
  .map(m => m.default ?? m)
  .sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity))

function App() {
  const [selectedRecipe, setSelectedRecipe] = useState(recipes[0])
  const [inputMode, setInputMode] = useState('flour') // 'flour' | 'dough'
  const [inputValue, setInputValue] = useState('')
  const [hydration, setHydration] = useState(recipes[0].hydrationDefault)

  function handleRecipeSelect(recipe) {
    setSelectedRecipe(recipe)
    setHydration(recipe.hydrationDefault)
  }

  // Derived — recomputed on every render, no useState
  const numericInput = Number(inputValue)
  const hasValidInput = inputValue !== '' && numericInput > 0

  const results = hasValidInput
    ? inputMode === 'flour'
      ? calcFromFlour(numericInput, selectedRecipe, hydration)
      : calcFromDoughWeight(numericInput, selectedRecipe, hydration)
    : null

  // Sum of already-rounded row grams → total matches what rows display.
  // Math.round(…*10)/10 only strips float noise; it doesn't re-round.
  const totalGrams = results
    ? Math.round(results.reduce((sum, ing) => sum + ing.grams, 0) * 10) / 10
    : null

  return (
    <div className="min-h-dvh bg-cream font-sans">
      <div className="max-w-md mx-auto px-4 pt-10 pb-12"
           style={{ paddingTop: 'max(2.5rem, env(safe-area-inset-top))' }}>

        {/* ── Header ─────────────────────────────────────── */}
        <header className="flex items-center gap-2.5 mb-5">
          {/* Grain icon */}
          <div
            className="w-8 h-8 rounded-xl bg-rye flex items-center justify-center flex-shrink-0"
            aria-hidden="true"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
              stroke="#FAF8F5" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22v-9"/>
              <path d="M12 13C9 10 6 9 6 9s1 4 6 4z"/>
              <path d="M12 13C15 10 18 9 18 9s-1 4-6 4z"/>
              <path d="M12 18C9 15 6 14 6 14s1 4 6 4z"/>
              <path d="M12 18C15 15 18 14 18 14s-1 4-6 4z"/>
              <path d="M12 8C9 5 6 4 6 4s1 4 6 4z"/>
              <path d="M12 8C15 5 18 4 18 4s-1 4-6 4z"/>
            </svg>
          </div>
          <h1 className="font-display text-xl font-bold text-warm-900 tracking-tight leading-none">
            Dough Calculator
          </h1>
        </header>

        <main className="flex flex-col gap-5">
          {/* ── Recipe Selector ─────────────────────────────── */}
          <RecipeSelector
            recipes={recipes}
            selectedRecipe={selectedRecipe}
            onSelect={handleRecipeSelect}
          />

          {/* ── Input Mode Toggle ───────────────────────────── */}
          <InputModeToggle
            inputMode={inputMode}
            onToggle={setInputMode}
          />

          {/* ── Primary Input ───────────────────────────────── */}
          <PrimaryInput
            inputMode={inputMode}
            value={inputValue}
            onChange={setInputValue}
          />

          {/* ── Hydration Control ───────────────────────────── */}
          <HydrationControl
            hydration={hydration}
            min={selectedRecipe.hydrationMin}
            max={selectedRecipe.hydrationMax}
            onChange={setHydration}
          />

          {/* ── Results ─────────────────────────────────────── */}
          <ResultsDisplay
            results={results}
            recipe={selectedRecipe}
            inputMode={inputMode}
            totalGrams={totalGrams}
          />
        </main>

      </div>
      <UpdatePrompt />
    </div>
  )
}

export default App
