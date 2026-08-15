# AGENTS.md

Two-app repo:
- `client/` — React 19 SPA (Vite) with a client-side cart, product catalog, and detail pages. Plain JavaScript (no TypeScript, no typecheck script). Run its npm commands from `client/`.
- `express-app/` — Express 5 + PostgreSQL backend (CommonJS). In-progress scaffold: only `db/` has code.

## Client (`client/`)

Commands (run from `client/`):
- `npm run dev` — Vite dev server
- `npm run build` — production build
- `npm run lint` — ESLint (flat config; `eslint.config.js`)
- `npm test` — vitest in **watch mode** (hangs in CI/scripts). Use `npx vitest run` for a one-off pass; `npx vitest run tests/App.test.jsx` to run a single file.

Conventions:
- **React Compiler is enabled** via `@rolldown/plugin-babel` + `reactCompilerPreset()` in `vite.config.js`. The README's "React Compiler is not enabled" note is stale template text — ignore it.
- Router: **`react-router` v8** (not `react-router-dom`). Always `import { ... } from "react-router"` (`Link`, `useNavigate`, `useParams`, `createBrowserRouter`, `MemoryRouter`).
- One folder per component under `src/components/<Name>/`: `Name.jsx` + `Name.module.css` (CSS Modules, co-located).
- Cart state lives in `CartContext`/`CartProvider` (wraps the whole app in `main.jsx`). Cart items are `{ product, quantity }`. `CartProvider` renders `<CartContext value={...}>` (React 19 context-as-provider).
- Imports mix explicit `.jsx` extensions and extensionless paths; Vite resolves both. Match the surrounding file's style.

Data & testing quirks:
- **No local product data**: components `fetch` the public dummyjson.com API at runtime (e.g. `/products/category/smartphones`, `/products/:id`). Dev/UI needs network. There are no API wrappers or mocks in the app. The client does not call `express-app` yet.
- Components check `res.status >= 400` to detect errors, **not** `res.ok` — fetch mocks must set `status` (or omit `ok`) to exercise the error path.
- Tests live in `tests/` (not co-located) and use vitest globals + `@testing-library/react` + jest-dom matchers (extended in `tests/setup.js`). `fetch` is mocked per-test with `vi.stubGlobal` / `vi.unstubAllGlobals`. `tests/utils.jsx` exports `renderWithRouter(initialRoute)` — use it for routing tests.
- Product list/detail render `<div>`s without `key` props in review rendering; the console logs a React key warning in tests. It's a known pre-existing warning — don't "fix" unrelated warnings unless asked.

## Backend (`express-app/`)

- Scaffold: **no `index.js` entrypoint yet**; `routes/`, `controllers/`, `errors/` are empty dirs. Only `db/` has code. CommonJS (`require`); deps: express 5, pg, dotenv.
- No test or lint setup: `npm test` just prints an error and exits 1.
- Requires PostgreSQL: `DATABASE_URL` must be set in `express-app/.env` (currently blank; `.env` is gitignored). `db/pool.js` throws at import if it's missing. `.env` also defines `PORT=3000`.
- Seed/schema: run `node db/populate_db.js` from `express-app/`. Creates the tables, then TRUNCATEs and re-seeds them (safe to re-run).
- Data access lives in `db/queries.js` — parameterized SQL helpers (`getProducts`, `getProductById`, `getCategories`, ...). `getProducts` filters via `{ categorySlug, search, minPrice, maxPrice, sortBy, order, limit, skip }` and returns `{ products, total, skip, limit }`; unknown category/product returns `null`.

## Deployment

- Root `vercel.json` rewrites all paths to `/index.html` so client BrowserRouter deep links work. Vercel auto-builds the client with `vite build`; `dist/` is gitignored.
