# Dough Calculator

A mobile-first Progressive Web App that helps bakers calculate ingredient amounts using baker's percentages. Enter your flour weight or target dough weight, pick a recipe, and instantly see all ingredient amounts — no mental math required.

<!-- TODO: Add screenshot of the app on iPhone -->
<!-- ![Dough Calculator on iPhone](screenshot.png) -->

## Live App

[dough-calculator.vercel.app](https://dough-calculator.vercel.app) *(deploy pending)*

## Features

- **Two input modes** — calculate by flour weight or by target dough weight
- **Real-time results** — ingredient amounts update as you type, no submit button
- **Adjustable hydration** — slider from 60–90% updates water weight instantly
- **Recipe library** — Saturday White, White + Poolish, Country Brown, Basic Levain
- **Works offline** — installable PWA, works without internet after first load
- **Mobile-first** — designed for iPhone at the kitchen counter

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

Recipes are JSON files in `src/data/recipes/`. Each recipe defines ingredients as baker's percentages (flour = 100%). See [CONTRIBUTING.md](CONTRIBUTING.md) for the full schema.

## License

[MIT](LICENSE)
