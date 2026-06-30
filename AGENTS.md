# Product Comparison Tool

Simple Express static server. No build step.

## Run

```sh
npm start
```

Serves on `http://localhost:3000`.

## Structure

- `server.js` — Express app, serves `public/` as static files.
- `public/index.html` — entrypoint page.
- `public/script.js` — all client-side logic (product cards, best-deal calculation).
- `public/style.css` — styles.

## Testing

- `npm test` — run unit/DOM tests (Vitest + happy-dom)
- `npm run test:watch` — run tests in watch mode
- `npm run test:e2e` — run E2E tests (Playwright)
- See `TESTING.md` for full testing guide and how to write new tests.

## Notes

- Only dependency is `express`.
- Filename has a typo: "comparisson" (double s). Don't silently fix it.

## Features

- Add/remove product cards dynamically
- Each card has: name, price, size, category selector (Volume/Mass/Units), unit selector
- Unit options per category:
  - **Volume**: ml, L, fl oz, pt, qt
  - **Mass**: g, kg, oz, lb, mg
  - **Units**: units, pack, dozen, case, box
- Best deal highlight: green border + badge on lowest price-per-unit
- Price-per-unit displayed on each card
- Responsive layout, mobile-friendly
