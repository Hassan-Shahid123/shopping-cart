# Feature Roadmap — Increase Project Scope

Goal: extend the finished client + Express/PostgreSQL backend with auth, orders, richer catalog, and admin features — following the project's existing patterns (routes/controllers/errors/db layering, `asyncHandler` + `AppError`, `{ error: message }` responses, `{ product, quantity }` cart items, React 19 context providers, CSS Modules, `react-router` v8).

**Big wins first:** auth + roles, server-side cart + checkout, search & filter UI (backend `db/queries.js` already supports `search`, `minPrice`, `maxPrice`, `sortBy`, `order`, `skip`/`limit` — no UI uses them yet), and server-side cart (cart currently lives in client React state and is lost on refresh).

## Authentication & users

1. **Registration / login**
   - **DB:** `users` table (`id`, `name`, `email` UNIQUE, `password_hash`, `role`, `created_at`). New `db/queries.js` helpers: `createUser`, `getUserByEmail`, `getUserById`.
   - **Backend:** add `bcryptjs` (pure JS, no native build) for hashing and `jsonwebtoken` for tokens (secret in `.env` as `JWT_SECRET`). New `routes/auth.js` + `controllers/auth.js`, mounted at `/api/auth` in `index.js`. `POST /register` (validate email/password, hash, insert, return `{ token, user }`), `POST /login` (verify, return `{ token, user }`), `GET /me` (protected, returns current user). Follow the existing controller validation style (small `to*` helpers that throw `BadRequestError`).
   - **Client:** `AuthContext`/`AuthProvider` mirroring `CartProvider`, wrapping the app in `main.jsx`. Persists `token` + `user` in `localStorage`; exposes `login`, `register`, `logout`. Small shared `client/src/api.js` helper that wraps `fetch`, attaches `Authorization: Bearer <token>`, and keeps the `res.status >= 400` error contract.

2. **Role-based access control**
   - **Backend:** `role` column on `users` (default `customer`, seed an `admin` account). New `middleware/auth.js`: `requireAuth` (verifies JWT, attaches `req.user`) and `requireRole("admin")` composing it. Add `UnauthorizedError` (401) and `ForbiddenError` (403) to `errors/AppError.js`; `errorHandler` already maps `AppError` → `{ error }`, so no other error changes needed.
   - **Client:** admin-only routes wrapped in a guard component that checks the role from `AuthContext` and redirects with `Navigate` (react-router v8).

3. **Protected frontend routes**
   - `routes.jsx`: wrap checkout/orders/account (and admin) routes with an `AuthGuard`; redirect to login preserving the intended URL. Navbar becomes auth-aware: Login/Register links for guests, user menu + logout for signed-in users. Fetches for protected endpoints go through the shared `api.js` helper so the token is added automatically.

4. **Account management**
   - **Backend:** `PATCH /api/auth/me` (update `name`) and `POST /api/auth/change-password` (verify current password, hash + update new). Both `requireAuth`.
   - **Client:** account page with profile form + change-password form, reusing existing form/error styling patterns.

## Cart & checkout

5. **Server-side cart**
   - **DB:** `cart_items` (`user_id`, `product_id`, `quantity`, UNIQUE `(user_id, product_id)`, FKs with `ON DELETE CASCADE`). `db/queries.js` helpers: `getCart`, `addCartItem`, `updateCartItemQuantity`, `removeCartItem`, `clearCart`. `getCart` returns items shaped `{ product: { id, title, price, thumbnail }, quantity }` so it matches the client's existing shape exactly.
   - **Backend:** `routes/cart.js` + controller (`requireAuth`): `GET /api/cart`, `POST /api/cart` (body `{ productId, quantity }`), `PUT /api/cart/:productId`, `DELETE /api/cart/:productId`, `DELETE /api/cart`.
   - **Client:** `CartProvider` hydrates from `GET /api/cart` on login and calls the API on every mutation (add/update/remove/clear) while keeping the current item shape — so `Cart.jsx` and `ProductDetail.jsx` need only minimal changes. Guests keep the existing client-side cart; merge guest items into the server cart on login.

6. **Checkout flow**
   - **DB:** `orders` (`id`, `user_id`, `status`, `total`, `shipping_address`, `created_at`) + `order_items` (`order_id`, `product_id`, `quantity`, `unit_price` — snapshot price at purchase time). `db/queries.js`: `createOrder`, `getOrderById`, `getOrdersByUser`.
   - **Backend:** `routes/orders.js` + controller (`requireAuth`). `POST /api/orders` validates a shipping address body, computes the total **server-side** from the user's cart, creates the order + items in one transaction (`BEGIN`/`COMMIT`, like `populate_db.js`), then clears the cart. No real payments — `status` starts `"placed"` and a "mock payment" step just advances it to `"paid"`.
   - **Client:** Checkout route with an address form → submits order → confirmation page. Wire the existing "Continue to Checkout" button in `Cart.jsx`.

7. **Order history**
   - **Backend:** `GET /api/orders` (current user's orders, newest first, with item counts) and `GET /api/orders/:id` (with items). `requireAuth`.
   - **Client:** "My Orders" page listing orders (date, status, total) linking to an order detail page; guarded behind auth.

8. **Wishlist**
   - **DB:** `wishlist_items` (`user_id`, `product_id`, UNIQUE pair, FKs `ON DELETE CASCADE`). `db/queries.js`: `getWishlist`, `addWishlistItem`, `removeWishlistItem`.
   - **Backend:** `routes/wishlist.js` + controller (`requireAuth`): `GET /api/wishlist`, `POST /api/wishlist`, `DELETE /api/wishlist/:productId`.
   - **Client:** heart toggle on `ProductCard`/`ProductDetail` (visible when logged in), plus a Wishlist page reusing `ProductCard`.

## Catalog & search

9. **Search bar UI**
   - **Backend:** no changes — `GET /api/products?search=...` already does `title ILIKE`.
   - **Client:** search input in the Navbar that navigates to `/products?search=<term>`. The Products page reads `useSearchParams`, builds the API query, and shows matched results (a single section when searching, the three category sections otherwise).

10. **Filter & sort panel**
    - **Backend:** no changes — all query params are already validated and supported by `parseListOptions` / `buildListConditions`.
    - **Client:** filter panel on the Products page (category dropdown, min/max price inputs, sort select, order toggle). State lives in URL search params via `useSearchParams` so filters are shareable and survive back/forward navigation. Refactor the three hardcoded category fetches in `Products.jsx` into one shared `useProducts(url)` hook (a generalization of `useData`).

11. **Pagination / "Load more"**
    - **Backend:** no changes — responses already include `skip`, `limit`, and `total`.
    - **Client:** "Load more" button that appends the next page (`skip = products.length`) until `products.length >= total`; or numbered pagination. Reuses the shared `useProducts` hook.

12. **Aggregate ratings**
    - **Backend:** extend `getProducts`/`toProductSummary` with a `LEFT JOIN`/subquery over `product_reviews` to include `rating` (avg, rounded to 1 decimal) and `ratingCount` in list responses.
    - **Client:** render average rating + star count on `ProductCard` using the existing `StarIcon`.

13. **Submit reviews**
    - **Backend:** `POST /api/products/:id/reviews` (`requireAuth`): validate `rating` (1–5) and non-empty `comment`, insert with `req.user.name`, return the created review (same shape as seeded reviews). Existing `getProductById` already returns `reviews` ordered by date, so detail pages pick it up on next fetch.
    - **Client:** review form below the Reviews section in `ProductDetail` (shown only when logged in); re-fetch the product after submit.

14. **Related products**
    - **Backend:** `GET /api/products/:id/related` — products in the same category or sharing ≥1 tag, excluding the current product, limited to ~4. New `db/queries.js` helper `getRelatedProducts` (tag overlap query + category fallback).
    - **Client:** "You may also like" row on `ProductDetail` reusing `ProductCard`.

## Admin

15. **Product CRUD**
    - **Backend:** `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id` (plus nested image/tag/review sub-resources), all under `requireRole("admin")`. New `db/queries.js` helpers (`createProduct`, `updateProduct`, `deleteProduct`); child tables cascade via existing FKs. Reuse `asyncHandler`, `BadRequestError`/`NotFoundError`, and the `parseListOptions`-style validation helpers.
    - **Client:** admin Product list + Create/Edit form (fields: title, description, price, category, thumbnail, images, tags) with an `AdminGuard` wrapper route.

16. **Category management**
    - **Backend:** `POST /api/categories`, `PUT /api/categories/:id`, `DELETE /api/categories/:id` (admin). `DELETE` returns `BadRequestError` if products exist in the category (prevent accidental cascade data loss) — otherwise delete.
    - **Client:** admin categories page (list, add, rename, delete) reusing the admin form patterns.
