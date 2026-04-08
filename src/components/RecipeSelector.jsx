export default function RecipeSelector({ recipes, selectedRecipe, onSelect }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-none">
      {recipes.map(recipe => (
        <button
          key={recipe.id}
          onClick={() => onSelect(recipe)}
          className={`shrink-0 px-4 min-h-[44px] rounded-full text-sm font-medium transition-colors ${
            selectedRecipe.id === recipe.id
              ? 'bg-rye text-cream'
              : 'bg-warm-100 text-rye/70 hover:bg-warm-200'
          }`}
        >
          {recipe.name}
        </button>
      ))}
    </div>
  );
}
