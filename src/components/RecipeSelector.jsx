export default function RecipeSelector({ recipes, selectedRecipe, onSelect }) {
  return (
    <div
      role="tablist"
      aria-label="Recipe"
      className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-none"
    >
      {recipes.map(recipe => {
        const isSelected = selectedRecipe.id === recipe.id
        return (
          <button
            key={recipe.id}
            role="tab"
            aria-selected={isSelected}
            onClick={() => onSelect(recipe)}
            className={`shrink-0 px-4 min-h-[44px] rounded-full text-sm font-medium transition-colors ${
              isSelected
                ? 'bg-rye text-cream'
                : 'bg-warm-100 text-rye/70 hover:bg-warm-200'
            }`}
          >
            {recipe.name}
          </button>
        )
      })}
    </div>
  );
}
