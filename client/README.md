# Shopping Cart — Client

React 19 SPA (Vite) for the shopping cart app. Features a client-side cart, product catalog, product detail pages, auth flows, wishlist, checkout, orders, and an admin panel.

> **Note:** The React Compiler **is** enabled via `@rolldown/plugin-babel` + `reactCompilerPreset()` in `vite.config.js`.

## Commands (run from `client/`)

```bash
npm install       # Install dependencies
npm run dev       # Start the Vite dev server
npm run build     # Production build
npm run preview   # Preview the production build
npm run lint      # ESLint (flat config)
npx vitest run    # Run tests once (non-watch)
```

## Details

- Router: **`react-router` v8** — import from `"react-router"` (not `react-router-dom`).
- Components: one folder per component under `src/components/<Name>/` (`Name.jsx` + `Name.module.css`).
- Cart state: `CartContext`/`CartProvider` (wraps the app in `main.jsx`).
- Data: fetched at runtime from the public [dummyjson.com](https://dummyjson.com) API (no local product data; dev/UI needs network). The client does not call the Express backend yet.

For full project setup and GitHub instructions, see the [root README](../README.md).
