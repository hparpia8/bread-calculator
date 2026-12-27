# Dough Calculator

A mobile-first Progressive Web App that helps bakers calculate ingredient amounts using baker's percentages. Enter your flour weight or target dough weight, pick a recipe, and instantly see all ingredient amounts — no mental math required.

<img src="docs/screenshot.png" width="560" alt="The calculator at iPhone size in light and dark, with controls on top and the weigh list below" />

## Live App

[dough-calculator.vercel.app](https://dough-calculator.vercel.app) *(deploy pending)*

## Features

- **Two input modes** — calculate by flour weight or by target dough weight, with one-tap amounts
- **Real-time results** — ingredient amounts update as you type, no submit button
- **Adjustable hydration** — slider, step buttons or typing, from 60–90%, and one tap back to the recipe's own
- **Weigh list** — large amounts you can read from across the counter; tap a row to tick it off once it's in the bowl
- **Dough band** — a stripe that shows the dough's make-up to scale and shifts as hydration changes
- **Recipe library** — Saturday White, Overnight White, White + Poolish, Country Brown, Overnight 40% Whole Wheat, Basic Levain
- **Your own recipes** — add them from the recipe picker in grams, ml, cups or spoons; edit or delete them any time. They're saved on the device, with no account and no sync
- **Light and dark** — follows the device setting
- **Works offline** — installable PWA, works without internet after first load
- **Mobile-first** — designed for iPhone at the kitchen counter, with a two-column layout on wider screens

## Tech Stack

- React 19 + Vite
- Tailwind CSS
- vite-plugin-pwa (offline support + home screen install)
- Vitest (unit tests)

## Local Setup

```bash
git clone https://github.com/hparpia8/bread-calculator.git
cd bread-calculator
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build locally |
| `npm run test` | Run unit tests |
| `npm run lint` | Lint with ESLint |

## Adding a Recipe

For yourself, use **Add recipe** in the app. It saves to that browser's `localStorage` (`src/lib/customRecipes.js`), so each device, and the Home Screen app and a Safari tab on one iPhone, keeps its own list.

Cups (240 ml), spoons and ml are turned into grams with [King Arthur Baking's weight chart](https://www.kingarthurbaking.com/learn/ingredient-weight-chart), kept in `src/lib/measures.js`. An ingredient that isn't in there has to be entered in grams.

To build one in for everyone: the built-in recipes are JSON files in `src/data/recipes/`. Each recipe defines ingredients as baker's percentages (flour = 100%). See [CONTRIBUTING.md](CONTRIBUTING.md) for the full schema and [DESIGN.md](DESIGN.md) for how the interface is put together.

## License

[MIT](LICENSE)
