import { toneClass } from '../lib/ingredients'

/**
 * The dough drawn to scale: one stripe per ingredient, sized by its share.
 * It runs across the seam between controls and amounts on a phone, and down it
 * on wider screens. Purely visual, because the list beside it says the same.
 */
export default function DoughBand({ ingredients }) {
  return (
    <div
      aria-hidden="true"
      className="flex h-4 gap-0.5 bg-strip py-1 short:h-3 short:py-0.5 md:sticky md:top-0 md:h-dvh md:w-7 md:flex-col md:px-1.5 md:py-0"
    >
      {ingredients.map(ing => (
        <div
          key={ing.id}
          className={`min-h-1 min-w-1 basis-0 transition-[flex-grow] duration-300 ease-out-expo ${toneClass(ing)}`}
          style={{ flexGrow: ing.percentage }}
        />
      ))}
    </div>
  )
}
