# Contributing to Dough Calculator

Thanks for your interest in contributing! This is a small, focused project — contributions that align with the goals below are welcome.

## Filing Issues

- Search existing issues before opening a new one
- Include your browser, OS, and steps to reproduce for bugs
- Feature requests are welcome — describe the use case, not just the solution

## Submitting Pull Requests

1. Fork the repo and create a branch from `main`
2. Install dependencies: `npm install`
3. Make your changes
4. Run tests: `npm run test`
5. Run the build: `npm run build`
6. Open a PR against `main` with a clear description of what and why

## Adding a New Recipe

Recipes live in `src/data/recipes/` as JSON files. Follow the existing schema:

```json
{
  "id": "your-recipe-id",
  "name": "Your Recipe Name",
  "type": "yeast",
  "hydrationDefault": 78,
  "hydrationMin": 60,
  "hydrationMax": 90,
  "bulkFermentation": {
    "durationHours": 5,
    "folds": 3,
    "foldIntervalMinutes": 30
  },
  "ingredients": [
    { "id": "flour", "name": "Flour", "percentage": 100, "isFlour": true },
    { "id": "water", "name": "Water", "percentage": 78, "dynamic": true },
    { "id": "salt", "name": "Salt", "percentage": 2.2 },
    { "id": "yeast", "name": "Instant Yeast", "percentage": 0.3 }
  ]
}
```

Key rules:
- Mark all flour ingredients with `"isFlour": true`
- Mark water with `"dynamic": true` so the hydration slider controls it
- Include the `bulkFermentation` block (used in v2)

## Code Style

- JavaScript (no TypeScript)
- Tailwind CSS for styling
- Pure functions in `src/lib/` — no React dependencies in calculation logic
- Run `npm run lint` before submitting

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
