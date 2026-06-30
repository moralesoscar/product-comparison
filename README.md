<div align="center">

# Price per Unit

Compare supermarket products by converting different units to find the true best deal.

[![Node.js](https://img.shields.io/badge/Node.js->=18-3c873a?style=flat-square&logo=node.js&logoColor=fff)](https://nodejs.org)
[![License](https://img.shields.io/badge/License-ISC-blue?style=flat-square)](LICENSE)
[![Built with OpenCode](https://img.shields.io/badge/Built%20with-OpenCode%20AI%20Agent-blueviolet?style=flat-square)](https://opencode.ai)

[Features](#features) &bull; [Get started](#get-started) &bull; [Testing](#testing) &bull; [Project structure](#project-structure)

</div>

## Overview

A lightweight, single-page tool for comparing products across different unit sizes. Enter the price and size of each product, and the app automatically converts everything to a common base unit (ml, g, or units) and highlights the best deal.

No build step. No frameworks. Just vanilla HTML, CSS, and JavaScript served by a minimal Express server.

> [!NOTE]
> This application was developed with the help of [OpenCode](https://opencode.ai), an AI-powered coding agent.

## Features

- **Dynamic product cards** -- Add or remove products on the fly
- **Unit conversion** -- Compare products with different sizes and units seamlessly
- **Three categories** -- Volume (ml, L, fl oz, pt, qt), Mass (mg, g, oz, lb, kg), and Units (units, pack, dozen, case, box)
- **Best deal indicator** -- Green border and badge on the lowest price-per-unit
- **Responsive layout** -- Works on desktop and mobile
- **Zero build step** -- No bundler, no transpiler, no framework

## Get started

### Prerequisites

- [Node.js](https://nodejs.org) 18 or later

### Install and run

```bash
npm install
npm start
```

The app is available at [http://localhost:3000](http://localhost:3000).

> [!TIP]
> Only one runtime dependency (`express`). Everything else runs directly in the browser.

## Testing

The project includes both unit and end-to-end tests.

| Command | Description |
| --- | --- |
| `npm test` | Run unit/DOM tests (Vitest + happy-dom) |
| `npm run test:watch` | Run unit tests in watch mode |
| `npm run test:e2e` | Run end-to-end tests (Playwright) |

## Project structure

```
product-comparisson/
├── server.js                 # Express static file server
├── public/
│   ├── index.html            # Entry page
│   ├── script.js             # Client-side logic (cards, unit conversion, best-deal)
│   └── style.css             # Styles and responsive layout
├── __tests__/
│   └── script.test.js        # Vitest unit/DOM tests
├── e2e/
│   └── product-comparison.spec.js  # Playwright E2E tests
└── package.json
```

### How it works

`script.js` defines conversion factors for each unit relative to a base unit (`ml` for volume, `g` for mass, `units` for count). When you fill in a product card, the app computes the price per base unit and compares it against all other products. The card with the lowest price-per-unit gets the `best-deal` highlight.

The global category selector (Volume / Mass / Units) determines which set of units is available and which base unit is used for comparison.
