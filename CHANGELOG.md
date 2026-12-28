# Decision log — Mini-shop (Task 3)

## 2026-12-26 — State library: Zustand

- **Did:** Chose the state library before any store code was written.
- **Options considered:** Redux Toolkit vs Zustand; criteria: structure vs boilerplate, selective subscriptions, immutability model, tooling/middleware, testing/resetting, pairing with the Task 4 query library (RTK → RTK Query, Zustand → TanStack Query). Reading: `docs/state-management.md` → _Theory_ and _Questions to weigh_.
- **Decision & justification:** Zustand — fits a small solo educational project, and will be paired with TanStack Query in Task 4.
- **Concepts explained:** —
- **TODO:** Store shape, context-vs-store, persistence, router, testing, E2E decisions still open.

## 2026-12-26 — Store shape

- **Did:** Defined what lives in stores, the cart item shape, and what is derived.
- **Options considered:** Products in the store (own store/slice with `products`, `loading`, `error`, `fetchProducts`) migrating to TanStack Query later vs keeping them out; cart item as `{ id, quantity }` (lookup product by id) vs a snapshot copy of the product; storing totals/count in state vs deriving them via selectors/helpers.
- **Decision & justification:** Products (read-only server data) live in Zustand separately from cart; cart is client state in its own Zustand store with `items` and actions `addItem`/`removeItem`/`updateQuantity`/`clearCart`. Cart item is a **product snapshot** — makes the cart self-contained, renders immediately from localStorage on reload without waiting for the API, and totals don't need to join cart with products. Only `items` + actions are stored; `totalCount`, `totalPrice`, `isEmpty` are derived via selectors/helpers — storing `totalPrice` separately would risk forgetting to recalculate it in one of the actions. Selectors planned: per-card quantity by id (primitive number to avoid re-rendering other cards), cart `items` + actions, `totalCount`/`totalPrice` for badge/flyout.
- **Concepts explained:** Trade-off of snapshot items (stale price if server changes) noted; derived vs stored state.
- **TODO:** Decide separate store vs slice for products when structuring files; context-vs-store, persistence, router, testing, E2E decisions still open.

## 2026-12-26 — Context vs store (theme vs cart) — rationale for Feature 6

- **Did:** Decided what belongs in React Context and what belongs in the Zustand store, and how the theme state is kept.
- **Options considered:** Theme in Context + cart in Zustand vs cart in Context; where the theme value lives and how it is applied. Criteria: how often the value changes, number of consumers, absence of selective subscriptions in Context vs Zustand selectors. Reading: `docs/context-api.md` → _Understanding Context API_.
- **Decision & justification (student's words):** React Context has no selective subscriptions — any change to the provider value re-renders every consumer. The theme changes rarely (only on a toggle click), so the built-in Context API is fully sufficient. The cart changes often, and in Context every click (add/remove/change quantity) would re-render all product cards in the catalogue. In Zustand components subscribe via selectors only to the slice they need, so a click re-renders only the affected card and the quantity counter. Hence theme → Context, cart → Zustand. Theme state (`'light' | 'dark'`) is kept in `ThemeProvider` via `useState` with lazy initialisation from `localStorage` (default `'light'`) so the saved theme is picked up immediately without a flash; a `useEffect` updates the `data-theme` attribute on `document.documentElement` (`<html>`) and writes the new value to `localStorage`; styles will use CSS variables (`[data-theme='light']`, `[data-theme='dark']`).
- **Concepts explained:** Context re-render behaviour vs selective subscriptions; lazy initialisation to avoid theme flash; `useEffect` as the one allowed direct DOM touch point; CSS variables per theme.
- **TODO:** Decide separate store vs slice for products; persistence approach, router, testing, E2E decisions still open.

## 2026-12-26 — Cart persistence: Zustand `persist` middleware

- **Did:** Chose how the cart is persisted to `localStorage`.
- **Options considered:** A — Zustand `persist` middleware (with `partialize` to store only `items`); B — custom sync via `localStorage` read on init + `store.subscribe`/hook write. Criteria: where sync logic lives, hydration on load, what is persisted, malformed/old data handling, test isolation, amount of manual code. Reading: Zustand docs → _Persisting store data_ and _Testing_; `docs/state-management.md` → Zustand path.
- **Decision & justification (student's words):** Option A (`persist`) — less manual boilerplate: it handles synchronous hydration on load, writing on changes, and safe JSON parsing; via `partialize` only the `items` array gets into `localStorage` (no actions/extra fields); test isolation is easy — in `beforeEach` clear storage (`localStorage.clear()`) and reset state via `setState({ items: [] })`.
- **Concepts explained:** Notes: `persist` parses JSON but does not validate shape (optional `version`/`migrate`/`merge`); with `persist` enabled `setState` also writes to storage, so test reset order matters.
- **TODO:** Decide separate store vs slice for products; router, testing, E2E decisions still open.

## 2026-12-26 — Router: TanStack Router with hash history

- **Did:** Chose the routing approach; noted that deployment is already automated via `main:.github/workflows/pages.yml`, triggered when CI succeeds on `state-management_*` branches (lint, format, coverage, build, e2e).
- **Options considered:** React Router vs TanStack Router vs no router (state-based view switching). Criteria: what "cart persists across navigation" (Feature 4) actually requires and how to verify it in E2E, setup cost vs prior Routing-task experience, behaviour on static GitHub Pages hosted under `--base .../state-management/` on reload/deep link, ecosystem pairing with TanStack Query, effect on unit tests and Playwright. Reading: `docs/router.md`.
- **Decision & justification (student's words):** TanStack Router with `createHashHistory` and two code-defined routes — `/` for the catalogue and `/cart` for the cart, plus a persistent cart summary/flyout in the root layout. Reasons: wants to get familiar with the TanStack ecosystem now since TanStack Query is planned for the next task; `createHashHistory` solves static hosting (reloading `/#/cart` gives no 404); real routes make "cart persists across navigation" demonstrable in E2E.
- **Concepts explained:** GitHub Pages deploy workflow triggers after CI success; base-path implications for static hosting; hash history vs browser history on static hosting.
- **TODO:** Decide separate store vs slice for products (and `products.json` vs FakeStore API); plan components; testing strategy and E2E scope decisions still open.

## 2026-12-26 — Project plan, product source, store layout

- **Did:** Sketched the file/component plan and closed the products-source and store-layout sub-decisions before coding.
- **Options considered:** Products from FakeStore API (real `fetchProducts` with loading/error) vs local `products.json`; criteria: exercising loading/error states, CI determinism (unit tests mock `fetch`, Playwright stubs via `page.route`), external dependency. One store with slices vs two independent stores (`useProductsStore`, `useCartStore`); criteria: persistence only needed for cart, per-store test isolation/reset.
- **Decision & justification (student's words):** FakeStore API — exercises real `fetchProducts` with `isLoading`/error handling; tests stay deterministic via mocked `fetch` in unit tests and `page.route` in Playwright. Two independent stores — `persist` is needed only for the cart, and each store is simpler to test and reset in `beforeEach`.
- **Plan:** `src/types/shop.ts` (`Product`, `CartItem`, `Theme`); `src/store/useProductsStore.ts` (`products`, `isLoading`, `error`, `fetchProducts`); `src/store/useCartStore.ts` with `persist` (`items`, actions, selectors `selectTotalCount`/`selectTotalPrice`); `src/context/ThemeContext.tsx` (`ThemeContext`, `ThemeProvider`, `useTheme`); `components/Header.tsx` (navigation, cart badge, theme toggle), `components/CartFlyout.tsx` (persistent summary in root layout), `components/ProductCard.tsx`; `pages/CatalogPage.tsx`, `pages/CartPage.tsx`; `router.tsx` (TanStack Router `createHashHistory`, `/` and `/cart`, root layout); `index.css` (styles + CSS variables for themes).
  Subscriptions: Header reads theme/toggleTheme + `totalCount`; CartFlyout reads primitive `totalCount`/`totalPrice`; CatalogPage reads `products`/`isLoading`/`error` and calls `fetchProducts`; ProductCard subscribes only to its own item quantity by id (number) + `addItem` to avoid re-rendering other cards; CartPage reads `items`/`totalPrice` and calls `updateQuantity`/`removeItem`/`clearCart`.
- **Concepts explained:** Partial subscriptions via primitive selectors; persist scoped to cart store only.
- **TODO:** Unit-testing strategy and E2E scope/structure decisions still open; then install Zustand/TanStack Router and start implementation.

## 2026-12-26 — Unit-testing strategy

- **Did:** Planned what is tested at store level, component level, and context level, and how tests stay isolated.
- **Options considered:** Store logic tested in isolation (actions, selectors, persist rehydrate) vs only through components; mocking `fetch` via `vi.stubGlobal('fetch', ...)`; testing `ThemeProvider` with a test consumer component vs through `Header`; resetting stores/storage/DOM attribute between tests; rendering router-dependent components with a reusable helper using `createMemoryHistory`; leaving only real end-to-end flows (navigation, reload on built app) to Playwright to avoid duplication. Reading: `docs/README.md` → Vitest / RTL, Zustand _Testing_.
- **Decision & justification (student's words):** Isolated store tests — `useCartStore`: `addItem` (new and repeat item), `removeItem`, `updateQuantity` (including `<= 0` edge), `clearCart`, `selectTotalCount`/`selectTotalPrice`, restore from `localStorage` via `persist.rehydrate()`; `useProductsStore`: `fetchProducts` loading/success/network-error via `vi.stubGlobal('fetch', ...)`. RTL component tests by user-visible behaviour: `ProductCard` (add click), `CatalogPage` (loading, error, list), `CartPage` (quantity change, removal, clear, empty state), `Header` and `CartFlyout` (badge and total). `ThemeContext`: `ThemeProvider` with a test consumer — initial value, reading saved theme from `localStorage`, light/dark toggle, `document.documentElement.dataset.theme` update, writing to `localStorage`. Isolation: in `beforeEach` — `localStorage.clear()`, reset both stores via `setState(...)`, clear `document.documentElement.dataset.theme`; in `afterEach` — `vi.unstubAllGlobals()`. Router-dependent components get a reusable test helper with `createMemoryHistory`. Playwright kept only for end-to-end user scenarios with real navigation and `page.reload()` against the built app.
- **Concepts explained:** Note on reset order (`localStorage.clear()` before `setState` because persisted `setState` writes back); decide `updateQuantity` behaviour at `<= 0` and cover it with a test.
- **TODO:** E2E scope/structure decision still open; then install Zustand/TanStack Router and start implementation.

## 2026-12-26 — E2E scope & structure (Playwright)

- **Did:** Planned Playwright scenarios, network stubbing, test isolation, and spec organization.
- **Options considered:** Scenarios: add to cart, cart management (quantity/remove/clear), persistence across navigation and reload, theme toggle; network: `page.route` for `https://fakestoreapi.com/products` with a fixed fixture vs hitting the real API (criteria: CI determinism, speed, rate limits, what the test proves); isolation: fresh Playwright `BrowserContext` per test vs `addInitScript` clearing; organization: page-object/helper structure vs inline role-based locators in specs with shared fixtures. Reading: Playwright docs → _Mock APIs_, _Locators_, _Browser contexts_ / test isolation.
- **Decision & justification (student's words):** All in `e2e/shop.spec.ts`: (1) adding to cart updates header badge and flyout total; (2) on `/#/cart` quantity (+/−) and item removal recalculate total; (3) after adding an item, navigating between `/` and `/cart` (asserting URL) and `page.reload()` keep cart contents; (4) theme toggle changes `data-theme` on `<html>` from light to dark and persists after `page.reload()`. `beforeEach` intercepts `https://fakestoreapi.com/products` via `page.route` returning a fixed 2–3 product array from `e2e/fixtures.ts` for speed and stable CI without external API. Isolation via the default clean `BrowserContext` per test (no `addInitScript` clearing) so `reload` inside a test proves real `localStorage` persistence while tests start clean. Organization: option B — inline role-based locators (`getByRole`, `getByText`) in the spec with the product fixture in `fixtures.ts`; for four scenarios this is simpler and more transparent than heavy PageObject classes, and semantic roles are resilient to markup changes.
- **Concepts explained:** —.
- **TODO:** Installation (Zustand, TanStack Router) and implementation to start.

## 2026-12-26 — Dependencies installed

- **Did:** Installed `zustand` (^5.1.1) and `@tanstack/react-router` (^1.172.1) via pnpm (local proxy `127.0.0.1:12334`).
- **Options considered:** — (follows the logged state-library and router decisions).
- **Decision & justification:** —.
- **Concepts explained:** —.
- **TODO:** Implement types + cart store → products store → theme context → components/pages/router → unit tests → E2E → styles → verify lint/format/coverage/build.

## 2026-12-27 — Types and cart store implemented

- **Did:** Student wrote `src/types/shop.ts` (`Theme`, `Product`, `CartItem extends Product` with `quantity`) and `src/store/useCartStore.ts` — Zustand store with `persist`.
- **Details:** `addItem` increments quantity for an existing item or adds a snapshot with quantity 1 (immutable updates); `removeItem`; `updateQuantity` removes the item when `quantity <= 0`; `clearCart`; `selectTotalCount` and `selectTotalPrice` (rounds to cents via `Math.round(rawTotal * 100) / 100`); `persist` uses custom key `talestris-mini-shop-cart` and `partialize` persists only `items`.
- **Student's decisions:** `updateQuantity <= 0` removes the item from the cart; custom `localStorage` key to avoid confusion during cross-check; total rounded to cents in `selectTotalPrice`.
- **Concepts explained (review notes):** Snapshot price is taken on first add and is not refreshed by later `addItem` calls (consistent with snapshot choice); `updateQuantity` for unknown id returns a new array without changes (harmless). Lint, format, and `tsc --noEmit` pass.
- **TODO:** Tests for cart store; products store; theme context; components/pages/router; unit tests; E2E; styles.

## 2026-12-27 — Products store implemented

- **Did:** Student wrote `src/store/useProductsStore.ts` — Zustand store with `products`, `isLoading`, `error`, `fetchProducts`; `PRODUCTS_API_URL` exported constant.
- **Details:** `fetchProducts` sets `isLoading: true, error: null`, fetches the API, throws on `!response.ok` with status in message, parses JSON as `Product[]`, sets `products`; on any error sets `error` message (`err instanceof Error ? err.message : 'Failed to load products'`); `finally` sets `isLoading: false`. No `any`; lint, format, `tsc --noEmit` pass.
- **Review notes:** On a failed refetch, previously loaded `products` remain in state (only `error` is set) — acceptable, error state should be rendered; error is stored as a user-facing string.
- **TODO:** Theme context; components/pages/router; unit tests; E2E; styles.

## 2026-12-27 — Theme context implemented

- **Did:** Student wrote `src/context/ThemeContext.tsx`: `THEME_STORAGE_KEY = 'talestris-mini-shop-theme'`, `ThemeContextValue { theme, toggleTheme }`, `ThemeProvider`, `useTheme`.
- **Details:** `getInitialTheme()` lazily reads `localStorage` and validates `'light' | 'dark'`, falling back to `'light'`; a single `useEffect` sets `document.documentElement.dataset.theme` and writes the theme to `localStorage`; `toggleTheme` uses functional state update wrapped in `useCallback`; context value memoised with `useMemo`; React 19 `<ThemeContext value={value}>`; `useTheme` throws if used outside `ThemeProvider`. Lint, format, `tsc --noEmit` pass.
- **Review notes:** No remarks. `data-theme` on `<html>` is the only direct DOM access, inside `useEffect` as required.
- **TODO:** Components/pages/router; unit tests; E2E; styles.

## 2026-12-27 — UI components and pages implemented

- **Did:** Student wrote `src/components/Header.tsx`, `CartFlyout.tsx`, `ProductCard.tsx`, and `src/pages/CatalogPage.tsx`, `CartPage.tsx`.
- **Details:** `Header` — brand/nav links (`Catalog`, `Cart ({count})` via `Link`), theme toggle button showing `Theme: Light/Dark` from `useTheme`, `totalCount` selector. `CartFlyout` — `aside` with `aria-label="Cart summary"`, reads primitive `totalCount`/`totalPrice`, `View cart` link to `/cart`. `ProductCard` — subscribes only to its own quantity by id (primitive) + `addItem`, shows `In cart: n` when > 0. `CatalogPage` — `useEffect` calls `fetchProducts`, renders loading `<output>`, `role="alert"` error with `Retry` button, empty state, grid of `ProductCard`s. `CartPage` — empty state with link back, rows with aria-labelled `-`/`+`/`Remove` buttons, `Clear cart`, `Total: $...`; reads `items`, `totalCount`, `totalPrice`, actions. Lint, format, `tsc --noEmit` pass.
- **Student's decision:** the `−` button calls `updateQuantity(id, quantity - 1)`; at quantity 1 this drops to 0 and removes the item per the `<= 0` rule.
- **Review notes:** UI text is in English (single language for role-based E2E locators). Not yet wired into router/layout and not styled (`index.css` step pending). `App.tsx`/`App.test.tsx` still starter placeholders.
- **TODO:** Router + `main.tsx` wiring; styles (`index.css` incl. responsive media queries); unit tests; E2E; replace starter smoke test and `e2e/example.spec.ts`.

## 2026-12-27 — Router and app wiring

- **Did:** Student wrote `src/router.tsx` and updated `src/main.tsx`; removed starter `src/App.tsx` and `src/App.test.tsx`; added dev-server settings to `vite.config.ts`.
- **Details:** `RootLayout` renders `Header`, `CartFlyout`, `<main><Outlet /></main>`; routes `/` (CatalogPage) and `/cart` (CartPage) parented to root route; `createRouter({ routeTree, history: createHashHistory() })`; module augmentation via `declare module '@tanstack/react-router' { interface Register { router: typeof router } }`. `ThemeProvider` wraps `RouterProvider` in `main.tsx` (context available app-wide). `vite.config.ts`: `server: { open: true, host: '127.0.0.1', port: 3000 }` (dev only; does not affect `preview` on 4173 used by Playwright). Lint, format, `tsc --noEmit`, `build` pass.
- **Review notes:** Typo `rootRout` → should be renamed `rootRoute`; no unit tests exist yet (until unit-test step); `e2e/example.spec.ts` still targets starter heading and must be replaced in E2E step.
- **TODO:** Fix `rootRoute` naming; styles (`index.css`); unit tests; E2E; rationale check (already in CHANGELOG), live link in PR; final lint/format/coverage/build.

## 2026-12-27 — Styles and responsive layout

- **Did:** Student wrote `src/index.css` (imported in `main.tsx`), and added visible quantity text (`<span aria-label="Quantity of ...">`) to cart item rows in `CartPage`.
- **Details:** CSS variables in `:root` (light defaults) overridden in `[data-theme='dark']` — covers page/surface/subtle backgrounds, text primary/secondary, border, accent, danger, shadow; global `box-sizing`, `focus-visible` outlines, hover states; `.app-shell` flex column; sticky `.header`; responsive `.products-grid` (`auto-fill, minmax(15rem, 1fr)`); fixed `.cart-flyout` bottom-right with link; cart row layout with image/details/controls; error box; `@media (max-width: 40rem)` — single-column grid, stacked cart rows, full-width flyout; `main` bottom padding avoids flyout overlap. Lint, format, `tsc --noEmit`, `build` pass.
- **Review notes:** `outline: 0.9rem` on `:focus-visible` looked like a typo (~14px thick) — asked student to fix before commit. Theme applied only via `data-theme` + CSS variables; no inline theme styles or direct DOM in JS.
- **TODO:** Fix focus outline value, commit styles; unit tests; E2E; live link in PR; final lint/format/coverage/build.

## 2026-12-27 — Unit tests for stores and theme context

- **Did:** Student fixed `outline` to `0.19rem` (commit `ae06fb4`), exported `CART_STORAGE_KEY` from `useCartStore.ts`, and wrote `src/store/useCartStore.test.ts`, `src/store/useProductsStore.test.ts`, `src/context/ThemeContext.test.tsx`.
- **Details:** Cart tests — add new/repeat item, `updateQuantity` positive / unknown id / `<= 0` removal, `removeItem`, `clearCart`, `selectTotalCount`/`selectTotalPrice` (`19.99*3 + 10.5 = 70.47`), persistence (`localStorage` JSON has only `items`; restore via save → reset → restore storage → `persist.rehydrate()`). Products tests — `fetch` mocked with `vi.stubGlobal`, deferred promise checks `isLoading: true`, success, non-ok status (error contains `500`), rejected fetch; `afterEach(vi.unstubAllGlobals)`. Theme tests — fallback on invalid stored value, reading saved `dark`, toggle updates text/`data-theme`/`localStorage`, `useTheme` outside provider throws (console.error mocked).
- **Result:** `pnpm test` — 3 files, 11 tests passed; lint, format, `tsc --noEmit` pass. First test run hit a transient Vitest worker error on Windows; second run passed.
- **Review notes:** No remarks; good branch coverage of store logic and context. Persistence test correctly handles `persist` writing on `setState` and rehydration.
- **TODO:** Component tests (RTL) with router helper; E2E specs replacing `example.spec.ts`; README/live link in PR; final coverage/lint/format/build.

## 2026-12-28 — Component tests (RTL)

- **Did:** Exported `routeTree` from `src/router.tsx`; added `src/test/renderWithRouter.tsx` helper (`createMemoryHistory({ initialEntries: [path] })` + `createRouter` + `await router.load()` + `ThemeProvider`/`RouterProvider`, stubs `window.scrollTo` for jsdom/TanStack Router); wrote `Header.test.tsx`, `ProductCard.test.tsx`, `CatalogPage.test.tsx`, `CartPage.test.tsx`.
- **Details:** `Header/CartFlyout` — cart count `Cart (2)`, `Items: 2`, `Total: $30.00`, `View cart` link, theme toggle changes button label and `data-theme`. `ProductCard` — product info, `Add to cart` increments visible `In cart: n` and store state. `CatalogPage` — rendered list from mocked `fetch`, error alert with status + `Retry` refetch, empty state `No products found`. `CartPage` — empty state + navigation back to `/`, `+`/`−` quantity and total (`within(main)` to avoid matching flyout total), `−` at 1 removes item, `Remove`, `Clear cart`.
- **Issue fixed:** failing `screen.getByText('Total: $40.00')` was a duplicate match — same text rendered by `CartFlyout` in root layout and `CartPage`; resolved with `within(screen.getByRole('main'))`. Added `window.scrollTo = () => {}` in helper to silence jsdom "not implemented" warning from router scrolling.
- **Result:** `pnpm test` — 7 files, 19 tests passed; `pnpm coverage` — statements 100%, branches 94.87%, functions 100%, lines 100% (thresholds statements ≥80 / branches ≥50 / functions ≥50 / lines ≥80); lint, format, `tsc --noEmit` pass.
- **Review notes:** No blockers. `window.scrollTo` stub could later live in `vitest.setup.ts` (fine in helper).
- **TODO:** E2E specs (`e2e/shop.spec.ts`, `e2e/fixtures.ts`) and remove `e2e/example.spec.ts`; README/live link in PR; final checks.

## 2026-12-28 — E2E tests (Playwright)

- **Did:** Student added `e2e/fixtures.ts` (3 mock products with data-URI SVG placeholder image) and `e2e/shop.spec.ts` (renamed/replaced `e2e/example.spec.ts`).
- **Details:** `beforeEach` stubs `https://fakestoreapi.com/products` via `page.route(... route.fulfill({ json: mockProducts }))`. Four scenarios: (1) add a specific product (`listitem` filtered by title → `Add to cart`) → header `Cart (1)`, flyout `Cart summary` shows `Items: 1` and `Total: $15.50`; (2) add Mug + Mouse, click `View cart`, assert URL `/#/cart`, `+` on Mug → quantity 2 and `Total: $60.99`, `Remove Wireless Mouse` → hidden, `Clear cart` → empty state; (3) add Mechanical Keyboard, click `Cart (1)` → URL `/#/cart`, `page.reload()` → item + `Total: $89.00` still shown, click `Catalog` → badge `Cart (1)` preserved; (4) `data-theme` starts `light`, click `Theme: Light` → `dark` + label `Theme: Dark`, `reload()` → `dark` persists. `pnpm e2e` — 4 passed (7.0s) against built app; lint, format, `tsc --noEmit` pass.
- **Review notes:** Fixed data-URI SVG namespace in `fixtures.ts` (`xmlns="http://www.w3.org/2000/svg"`). Scenarios rely only on user-visible roles/text/URLs; each test uses fresh Playwright context for storage isolation.
- **TODO:** Commit E2E; README rationale / live link in PR; final full check.

## 2026-12-28 — README and final checks

- **Did:** Replaced the starter `README.md` with the project README: description, features, tech stack, architecture (stores, cart snapshot, derived selectors, partial subscriptions, theme context), project structure, run scripts, unit/component and E2E test overview with coverage numbers, deployment/CI, decision-log pointer, live demo link (`https://talestris.github.io/rs-react-setup-2/state-management/`, confirmed 200).
- **Feature 6 rationale:** Included the student's own rationale (Context has no selective subscriptions and theme changes rarely; cart changes often and would re-render all product cards in Context, while Zustand selectors limit updates to the affected card/counter) — expanded from the student's words recorded in the `Context vs store` entry above.
- **Result:** `pnpm format`, `pnpm verify:harness` pass after formatting README with Oxfmt. Student reported CI passed, deploy succeeded, PR opened into `state-management`, and live link submitted for cross-check.
- **TODO:** Commit README; optional final full `lint/format/coverage/build/e2e` run before review.

## 2026-12-28 — Favicon

- **Did:** Student added `public/favicon.ico` and `<link rel="icon" type="image/x-icon" href="/favicon.ico" />` in `index.html` (inside `<head>`, outside the `AI-COACH-RULES` block). AI re-ran Oxfmt on `index.html` (student's editor had re-indented it).
- **Verification:** `pnpm lint`, `pnpm format`, `pnpm build` pass; Vite copies `favicon.ico` to `dist/` and rewrites the href with `--base` (checked with a test base path). Commit pending push.
- **TODO:** Push; confirm favicon on GitHub Pages after deploy.

## 2026-12-28 — Mobile theme fix: color-scheme, layout effect, no transition

- **Did:** Diagnosed mobile issue (Chrome on Android auto-dark was recolouring the light theme because the page did not declare supported schemes, making the app's dark palette look lighter than the forced-dark light one; `useEffect` applied `data-theme` after first paint; body colour transition added to perceived flicker). Student applied fixes in `index.css`, `index.html`, `ThemeContext.tsx`.
- **Options considered:** (1) Declare `color-scheme` via CSS on `:root` / `[data-theme='dark']` and/or `<meta name="color-scheme" content="light dark">` to stop browser auto-dark; (2) respect `prefers-color-scheme` on first visit vs keep `'light'` default; (3) remove initial flash via inline head script vs `useLayoutEffect` vs leaving `useEffect`; (4) keep body colour transition vs remove vs respect `prefers-reduced-motion`. Reading: MDN `color-scheme`, `prefers-color-scheme`.
- **Decision & justification (student's words):** (1) Added `color-scheme: light` in `:root`, `color-scheme: dark` in `[data-theme='dark']`, and `<meta name="color-scheme" content="light dark">` in `index.html` so mobile Chrome does not force-darken and distort the palette. (2) Kept `'light'` as the default when `localStorage` is empty — predictable behaviour, matches the plan and existing tests, and with `color-scheme` declared the light theme should no longer be recoloured by the browser. (3) Replaced `useEffect` with `useLayoutEffect` in `ThemeContext.tsx` so the theme is applied synchronously before paint, without duplicating logic in `index.html`. (4) Removed the `body` transition so theme switching no longer flickers.
- **Verification:** `pnpm lint`, `pnpm format` (after re-running Oxfmt on `index.html`), `pnpm test` — 19 passed (one first run hit transient Vitest fork-worker timeouts on Windows; immediate rerun passed), `pnpm build`, `pnpm e2e` — 4 passed.
- **Review notes:** Correct; residual theoretical first-paint flash before JS loads with a saved dark theme remains (accepted by choosing `useLayoutEffect` over an inline head script). `index.html` was again re-indented by student's editor; Oxfmt restored formatting.
- **TODO:** Commit this fix; verify on Android Chrome after deploy.
