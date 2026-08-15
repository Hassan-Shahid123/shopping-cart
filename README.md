# Shopping Cart

A full-stack shopping cart application with a React 19 frontend (Vite) and an Express 5 + PostgreSQL backend.

## Features

### Frontend (React 19 SPA)
- **Product catalog** — Browse products by category with search, price filtering, and sorting
- **Product details** — View product images, descriptions, tags, and user reviews
- **Shopping cart** — Add/remove items, update quantities, persistent cart state via React Context
- **User authentication** — Register, login, and manage your account; JWT-based auth
- **Wishlist** — Save products for later
- **Checkout & Orders** — Place orders and view order history / details
- **Admin panel** — Admin users can create, edit, and delete products
- **Responsive UI** — CSS Modules with a clean, modern design
- **React Compiler** — Optimized re-renders via the React Compiler plugin

### Backend (Express 5 + PostgreSQL)
- **RESTful API** — Parameterized SQL queries for products, users, cart, orders, reviews, wishlist, and categories
- **Authentication** — JWT-based login/register with bcrypt password hashing
- **Admin roles** — Role-based authorization for admin endpoints
- **Product management** — Full CRUD with product images and tags (transactions)
- **Order management** — Order creation, status updates, and order history
- **Database seed script** — Easily populate the database with sample data

## Tech Stack

| Layer       | Technology                                        |
| ----------- | ------------------------------------------------- |
| Frontend    | React 19, Vite 8, react-router v8, CSS Modules    |
| Backend     | Express 5 (CommonJS), PostgreSQL (via `pg`)       |
| Auth        | JWT (`jsonwebtoken`), bcrypt                      |
| Testing     | Vitest, @testing-library/react, jsdom             |
| Linting     | ESLint (flat config)                              |

## Prerequisites

- **Node.js** 18+ (LTS recommended)
- **npm** 9+
- **PostgreSQL** 14+ running locally (or a remote instance)
- A GitHub account (for pushing the repo)

## Project Structure

```
shopping-cart/
├── client/              # React 19 SPA (Vite)
│   ├── src/
│   │   ├── components/  # Co-located components (JSX + CSS Modules)
│   │   ├── main.jsx     # Entry point
│   │   └── routes.jsx   # Route definitions
│   ├── tests/           # Vitest test files
│   └── package.json
├── express-app/         # Express 5 + PostgreSQL backend
│   ├── db/
│   │   ├── pool.js      # PG pool connection
│   │   ├── queries.js   # Data access layer
│   │   └── populate_db.js  # Schema + seed script
│   ├── .env             # Environment variables (gitignored)
│   └── package.json
├── vercel.json          # Rewrite config for SPA routing
└── .gitignore
```

## Setup

### 1. Clone the repository

```bash
git clone https://github.com/Hassan-Shahid123/shopping-cart.git
cd shopping-cart
```

### 2. Backend setup

```bash
cd express-app
npm install
```

Create a PostgreSQL database (`shopping_cart`) and configure `express-app/.env`:

```env
PORT=3000
DATABASE_URL=postgresql://<user>:<password>@localhost:5432/shopping_cart 
JWT_SECRET=<a-secret-key>
```

> **Note:** `.env` is gitignored. You'll need to create it from scratch or copy the template.

Run the database seed script to create tables and populate sample data:

```bash
node db/populate_db.js
```

### 3. Frontend setup

```bash
cd ../client
npm install
```

### 4. Run the app locally

**Backend** (from `express-app/`):

```bash
node index.js
```

> The backend scaffold expects an `index.js` entrypoint — ensure one exists or run the Express server directly.

**Frontend** (from `client/`):

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Running Tests

Run frontend tests (from `client/`):

```bash
npx vitest run          # Single pass
npx vitest run tests/App.test.jsx   # Single file
```

The backend does not have test setup yet — `npm test` will exit with an error.

## Linting

```bash
cd client && npm run lint
```