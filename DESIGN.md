# Design

The calculator has two jobs: set the batch once, then weigh it out one ingredient at a time. The second takes far longer and happens with floury hands, so the weigh list gets the space and the largest type.

## Structure

- **Field** (golden crust with espresso ink, dark toasted brown at night): recipe, weight, hydration.
- **Sheet** (white, deep brown at night): the weigh list and the total.
- **Dough band**: the stripe on the seam between them, one segment per ingredient, sized by baker's percentage. It is the only decoration, and it carries data. Horizontal on phones, vertical from 768px.

## Colour

Tokens live in `src/index.css` and flip with `prefers-color-scheme`. Use the token, never a hex value in a component.

| Token | Use |
|---|---|
| `field`, `field-well`, `field-ink`, `field-soft` | Control area: ground, inset, text, secondary text |
| `sheet`, `sheet-tint`, `ink`, `ink-soft`, `line` | Weigh list: ground, hover, text, secondary text, rules |
| `solid`, `on-solid` | Anything selected or pressed |
| `danger` | Error messages and deleting, on the sheet only |
| `flour`, `grain`, `water`, `salt`, `yeast`, `starter`, `other` | Ingredient colours, in the band and the tick boxes only |
| `mark` | The check drawn on an ingredient colour |

Text stays at 4.5:1 or better on its ground. Ingredient colours never carry meaning alone: every row has its name.

## Type

Radio Canada Big, one variable file (Latin, 400 to 700), self-hosted for offline use. Proportional figures: this face's tabular set widens the 1, the point and the spaces, which reads badly at large sizes. The batch weight is the largest thing on screen, then the ingredient amounts, then everything else.

## Touch and keyboard

- Targets are at least 44px, 48px or more for the ones used mid-bake.
- Every slider has step buttons and a typed value beside it.
- The top bar only says which app this is: icon and name, no controls. The recipe is the first setting below it.
- The recipe picker on phones follows the iOS pop-up button: a filled well with its label, the current choice and an up/down chevron, in the same shape as the controls under it. The batch weight is the only underlined value.
- A sheet starts with a title and a 32px close button (44px to tap), then 12px of space before its content. Focus goes to the title, never to Close, because iOS would draw a ring around it.
- Someone's own recipes come first in the picker, each with a pencil. Built-in ones can't be changed. Add recipe stays in view below the scrolling list.
- The recipe form is a sheet on phones and a centred window from 768px, with Cancel and Save always at the top. A tap outside it never discards typing.
- The form is labels and boxes. What needs explaining goes in one quiet line each at the very bottom. A row only gets a second line for a problem, or for the grams a cup or spoon comes to. Problems show after the first try at saving.
- Amounts are in grams unless the row's unit says otherwise. Changing the unit never changes the number.
- Questions (leave without saving, delete) appear in place in the form, not in a second window.
- On someone's own recipe the slider is called Water, not Hydration: it moves the plain water only, and milk, egg or a starter also count towards hydration.
- Groups in the field sit further apart than the parts inside them.
- Rows are real checkboxes. A tick clears itself if that ingredient's amount changes.
- The focus ring uses `ink`, not the button's own text colour. On a `solid` ground set `--ring` to `on-solid`.
- Motion only shows a change of state and is switched off by `prefers-reduced-motion`.
