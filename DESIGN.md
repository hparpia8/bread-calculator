# Design

The calculator has two jobs: set the batch once, then weigh it out one ingredient at a time. The second takes far longer and happens with floury hands, so the weigh list gets the space and the largest type.

## Structure

- **Field** (butter yellow, dark green at night): recipe, weight, hydration.
- **Sheet** (white, near-black at night): the weigh list and the total.
- **Dough band**: the stripe on the seam between them, one segment per ingredient, sized by baker's percentage. It is the only decoration, and it carries data. Horizontal on phones, vertical from 768px.

## Colour

Tokens live in `src/index.css` and flip with `prefers-color-scheme`. Use the token, never a hex value in a component.

| Token | Use |
|---|---|
| `field`, `field-well`, `field-ink`, `field-soft` | Control area: ground, inset, text, secondary text |
| `sheet`, `sheet-tint`, `ink`, `ink-soft`, `line` | Weigh list: ground, hover, text, secondary text, rules |
| `solid`, `on-solid` | Anything selected or pressed |
| `flour`, `grain`, `water`, `salt`, `yeast`, `starter` | Ingredient colours, in the band and the tick boxes only |
| `mark` | The check drawn on an ingredient colour |

Text stays at 4.5:1 or better on its ground. Ingredient colours never carry meaning alone: every row has its name.

## Type

Radio Canada Big, one variable file (Latin, 400 to 700), self-hosted for offline use. Proportional figures: this face's tabular set widens the 1, the point and the spaces, which reads badly at large sizes. The batch weight is the largest thing on screen, then the ingredient amounts, then everything else.

## Touch and keyboard

- Targets are at least 44px, 48px or more for the ones used mid-bake.
- Every slider has step buttons and a typed value beside it.
- Controls that open something (the recipe picker on phones) are outlined, labelled fields on the sheet colour. Controls that switch something in place are filled wells. The batch weight is the only underlined value.
- Groups in the field sit further apart than the parts inside them.
- Rows are real checkboxes. A tick clears itself if that ingredient's amount changes.
- Motion only shows a change of state and is switched off by `prefers-reduced-motion`.
