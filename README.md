# Kitten Feeding Calculator

A small, mobile-friendly calculator for estimating kitten feeding quantities from:

- kitten weight;
- food energy in kcal per can;
- desired feedings per day.

The calculation is documented and grounded in published veterinary guidance for kittens from weaning to about four months.

## Status

Static Vite/Pico app with Merck-based calculation logic, domain tests, source notes, and safety copy.

## Development

Install dependencies:

```bash
npm install
```

Start the local development server:

```bash
npm run dev
```

Run automated tests:

```bash
npm test
```

Build the production bundle:

```bash
npm run build
```

Preview the production bundle locally:

```bash
npm run preview
```

Pico CSS is installed from npm with `@picocss/pico` and imported globally from `src/main.js`.

## Deployment

GitHub Pages deployment is configured through GitHub Actions. The workflow runs on pushes to `main` and can also be started manually with `workflow_dispatch`.

The deployment job installs from the lockfile with `npm ci`, then requires `npm test` and `npm run build` to pass before uploading the generated `dist` artifact to GitHub Pages.

Vite uses the repository base path `/kitten-feeding-calculator/` so built assets resolve under the GitHub Pages project URL. Issue and milestone branch pull requests do not deploy; production deployment happens only after a reviewed merge to `main`.

Release checklist for issue #7: before the release merge or first workflow run, a maintainer must switch the repository GitHub Pages setting from legacy branch publishing (`main` / root) to GitHub Actions. In the GitHub UI, use Settings -> Pages -> Build and deployment -> Source -> GitHub Actions, or make the equivalent API setting change.

## Voice and Visual Direction

Use a knowledgeable-friend voice: warm, plain, and concise without baby-talk. Prefer labels such as "Your kitten's weight," "Calories in each can," and "Meals per day." Frame outputs as estimates, such as "About 2.1 cans each day," and make validation messages recoverable and blame-free. Jokes or puns should be rare.

Keep veterinary boundaries explicit. Do not soften the weaning-to-about-four-months scope, Merck attribution, 2.5 x RER basis, rounding explanation, full-canned-food assumption, mixed-feeding caution, or guidance to ask a veterinarian when needed.

Keep the visual system Pico-first. Use system fonts, Pico controls, and a narrow warm cream, ginger/coral, and botanical palette with accessible dark equivalents. Decorative details should be lightweight, text-free, and silent to assistive technology; do not add tracking assets, external fonts, custom controls, or clutter.

## Template Attribution

The semantic shell is adapted structurally from Pico CSS v1 Company example:

- URL: https://github.com/picocss/examples/tree/master/v1-company
- Pinned commit: `fb8bc72839f3b0f3c0eb0075978c7779ca124f4e`

## Disclaimer

This project provides general estimates and does not replace individualized veterinary advice.
