# Mini-shop — RS React Task 3 (State Management + Context)

A small **Mini-shop** built for Task 3 of the RS School React course: a product catalogue loaded from
the FakeStore API, a cart with quantities and totals that persists to `localStorage`, and a light/dark
theme switch.

**Live demo:** <https://talestris.github.io/rs-react-setup-2/state-management/>

## Features

- **Product catalogue** — products are fetched from [FakeStore API](https://fakestoreapi.com/products)
  with loading, error (with **Retry**) and empty states.
- **Cart** — add products, change quantity (`+` / `−`), remove items, clear the cart; item count and
  total price are shown in the header badge and in a persistent cart summary (flyout) on every page.
- **Auto-removal at zero** — decreasing quantity below 1 (or calling `updateQuantity(id, 0)`) removes
  the item from the cart.
- **Cart persistence** — the cart survives navigation and page reloads via Zustand `persist`
  (`localStorage` key `talestris-mini-shop-cart`; only `items` is persisted).
- **Theme** — light/dark switch in the header, implemented with React Context; the theme is saved to
  `localStorage` (`talestris-mini-shop-theme`) and applied via `data-theme` on `<html>` + CSS variables.
- **Routing** — TanStack Router with `createHashHistory`: `/` (catalogue) and `/cart` (cart page), with
  the header and cart flyout in the root layout. Hash history keeps deep links/reloads working on static
  GitHub Pages hosting.

## Tech stack

| Area       | Choice                                                              |
| ---------- | ------------------------------------------------------------------- |
| UI         | React 19 + TypeScript (strict, no `any`, no `ts-ignore`) + Vite     |
| State      | Zustand (cart + products stores), React Context (theme)             |
| Routing    | TanStack Router (`createHashHistory`)                               |
| Styling    | Plain CSS with custom properties per theme + responsive media query |
| Quality    | Oxlint, Oxfmt, Husky hooks                                          |
| Unit tests | Vitest + React Testing Library + jsdom + jest-dom                   |
| E2E tests  | Playwright (Chromium), run against the production build             |
| Deployment | GitHub Actions CI → GitHub Pages                                    |

## Architecture

### Why theme is in Context and cart is in Zustand

React Context has **no selective subscriptions**: when the provider value changes, every consumer
re-renders. The theme changes rarely — only when the user clicks the toggle — so the built-in Context API
is fully sufficient for it. The cart changes often, and if it lived in Context, every click (adding or
removing an item, changing quantity) would re-render all product cards in the catalogue. With Zustand,
components subscribe via **selectors** to just the slice they need, so a click re-renders only the
affected product card and the quantity/counter that actually changed. That is why the theme lives in
Context and the cart lives in the Zustand store.

### Stores

- **`useCartStore`** (`src/store/useCartStore.ts`) — client state: `items` (product snapshot +
  `quantity`), actions `addItem`, `removeItem`, `updateQuantity`, `clearCart`, wrapped with `persist`
  and `partialize` (only `items` is stored). Totals are **derived**, not stored: `selectTotalCount` and
  `selectTotalPrice` (rounded to cents) are selectors. Keeping totals derived avoids forgetting to
  recalculate them in one of the actions.
- **Cart item shape** — a snapshot of the product (`id`, `title`, `price`, `image`) plus `quantity`.
  This makes the cart self-contained: it renders immediately from `localStorage` on reload without
  waiting for the API, and total selectors do not need to join cart items with the products list. The
  trade-off is that the price is fixed at the moment the product is first added.
- **`useProductsStore`** (`src/store/useProductsStore.ts`) — server data: `products`, `isLoading`,
  `error`, `fetchProducts`. It is a separate store from the cart (persistence is only needed for the
  cart, and independent stores are easier to test and reset). In the next task this server state will
  move to TanStack Query.
- **Partial updates** — `ProductCard` subscribes only to the quantity of its own product (a primitive
  number via a selector), so adding an item does not re-render other cards. `Header` and `CartFlyout`
  subscribe to primitive `totalCount` / `totalPrice`.

### Theme context

`ThemeProvider` (`src/context/ThemeContext.tsx`) keeps `'light' | 'dark'` in `useState` with lazy
initialisation from `localStorage` (falling back to `'light'` for missing/invalid values). A single
`useEffect` updates `document.documentElement.dataset.theme` and writes the value to `localStorage`; this
is the only direct DOM access in the app. Styles are driven by CSS variables in `:root` and
`[data-theme='dark']` (`src/index.css`). `useTheme()` throws if used outside the provider.

### Project structure

```text
src/
  types/shop.ts              # Product, CartItem, Theme
  store/
    useCartStore.ts          # cart state, actions, selectors, persist
    useProductsStore.ts      # products fetch state
  context/ThemeContext.tsx   # ThemeContext, ThemeProvider, useTheme
  components/
    Header.tsx               # navigation, cart badge, theme toggle
    CartFlyout.tsx           # persistent cart summary in root layout
    ProductCard.tsx          # product card with "Add to cart" + per-item quantity
  pages/
    CatalogPage.tsx          # fetch + loading/error/empty/list states
    CartPage.tsx             # cart items, quantity controls, remove, clear
  router.tsx                 # TanStack Router (/ and /cart) + root layout
  index.css                  # theme variables, layout, responsive styles
  main.tsx                   # ThemeProvider + RouterProvider
e2e/
  fixtures.ts                # mock products for API stubbing
  shop.spec.ts               # Playwright user journeys
```

## Getting started

Prerequisites: **Node.js 24** (see `.nvmrc`) and **pnpm** (`corepack enable` or
<https://pnpm.io/installation>; other package managers are blocked by `only-allow pnpm`).

```sh
pnpm install     # install dependencies + Husky hooks
pnpm dev         # start Vite dev server (opens http://127.0.0.1:3000 automatically)
```

Other useful scripts:

```sh
pnpm build       # type-check + production build
pnpm preview     # preview the production build
pnpm lint        # Oxlint
pnpm format      # Oxfmt check (pnpm format:fix to write)
pnpm test        # Vitest (unit + component) once
pnpm coverage    # Vitest with coverage thresholds
pnpm e2e         # Playwright against the built app (builds + serves on port 4173)
```

> The first E2E run needs Chromium: `pnpm exec playwright install chromium`.

## Testing

### Unit and component tests (Vitest + RTL)

- **Stores** — cart actions, derived selectors, `localStorage` persistence and rehydration via
  `persist.rehydrate()`; products store loading/success/HTTP-error/network-error with a mocked `fetch`.
- **Theme context** — default/fallback value, reading saved theme, toggling, `data-theme` and
  `localStorage` synchronisation, error outside the provider.
- **Components** — `ProductCard`, `CatalogPage`, `CartPage`, `Header` + `CartFlyout` rendered through a
  reusable `renderWithRouter` helper (`createMemoryHistory` + real route tree). Tests assert
  user-visible behaviour (text, roles, navigation) and isolate stores/`localStorage`/`fetch` mocks per
  test.

Current coverage (`pnpm coverage`): **statements 100%, branches 94.87%, functions 100%, lines 100%**
(thresholds: statements ≥ 80%, branches ≥ 50%, functions ≥ 50%, lines ≥ 80%).

### End-to-end tests (Playwright)

`e2e/shop.spec.ts` runs against the production build (`pnpm build && pnpm preview --port 4173`) and
stubs `https://fakestoreapi.com/products` with `page.route` so tests are deterministic and network-free.
Each test gets a fresh `BrowserContext`, so `localStorage` starts clean:

1. adding a product updates the header badge and the cart flyout total;
2. on `/#/cart`, changing quantity (`+`) and removing an item recalculate the total, `Clear cart` shows
   the empty state;
3. the cart persists across navigation (`/` ↔ `/#/cart`) and `page.reload()`;
4. the theme toggle flips `data-theme` on `<html>` and the choice persists across reload.

## Deployment and CI

GitHub Actions runs CI on every push: `verify:harness`, `lint`, `format`, `coverage`, `build` and a
separate Playwright `e2e` job. When CI succeeds on a `state-management_*` branch, the `pages.yml` workflow
from `main` builds the app and publishes it to GitHub Pages at the live demo link above.

## Decision log

`CHANGELOG.md` records the decisions, options considered and justifications for this task (state library,
store shape, Context vs store, persistence, router, testing strategy, E2E scope). Background reading and
the task specification live in [`docs/`](./docs/), including [`docs/TASK.md`](./docs/TASK.md).
