# PROSHOP Clothing

A complete, original full-stack clothing e-commerce project built with **React + Vite** on the frontend and **Node.js + Express** on the backend. Bold black/red/white fashion design, fully responsive, with dark/light themes and no external image dependencies (product visuals are pure CSS gradients).

> Built as a portfolio project. Product names, copy and design are original. Prices are in INR.

## Features

**Storefront**
- Home page with hero, category tiles, trending products, perks and newsletter signup
- Product listing with **search, category/gender/price filters and sorting** (featured, newest, price, rating)
- Product detail pages with size/colour selection, quantity, ratings, stock hints and related products
- **Cart** with quantity controls, savings and free-shipping threshold (₹999), persisted in `localStorage`
- **Wishlist** with heart toggles, persisted in `localStorage`
- **Checkout** with delivery address form and **COD + UPI (placeholder)** payment options
- Order history page for logged-in users
- About, Contact, Privacy Policy, Terms, Shipping & Returns pages
- Dark/light theme toggle, mobile-first responsive layout, toast notifications

**Accounts & Admin**
- Register/login with **salted scrypt password hashing** (Node `crypto`, no extra deps)
- **JWT-style HMAC tokens** issued by the API and verified on protected routes
- Admin dashboard: stats, **product create/edit/delete**, order list with status updates
- Demo admin account: `admin@proshop.test` / `Admin@123` (change/remove before real use)

**Backend API**
- Seeded catalog: 12 products across 8 categories
- In-memory data store (easy to swap for MongoDB/Postgres later)
- Stock validation and decrement on order placement
- Minimal CORS handling without extra dependencies
- Serves the built frontend from `dist/` in production

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, React Router 6, Vite 5, plain CSS |
| Backend | Node.js 18+, Express 4 |
| Auth | Node `crypto` scrypt + HMAC-signed tokens |
| Data | In-memory seed data (`server/data.js`) |

## Project Structure

```
proshop-clothing/
├── index.html
├── package.json
├── vite.config.js          # dev server + /api proxy to :5000
├── vercel.json             # SPA rewrite for Vercel
├── .env.example
├── server/
│   ├── index.js            # Express API (auth, products, orders, admin)
│   └── data.js             # seeded categories + products
└── src/
    ├── main.jsx
    ├── App.jsx             # routes
    ├── api.js              # API client with seed-data fallback
    ├── data.js             # frontend copy of seed catalog
    ├── styles.css          # design system (dark/light)
    ├── context/StoreContext.jsx   # cart, wishlist, auth, theme
    ├── components/         # Navbar, Footer, ProductCard
    └── pages/              # Home, Products, ProductDetail, Cart/Checkout,
                            # Auth, Account, Admin, Static pages
```

## Getting Started

Requirements: Node.js 18+ and npm.

```bash
git clone https://github.com/<your-username>/proshop-clothing.git
cd proshop-clothing
npm install
```

Run the backend (terminal 1):

```bash
npm run dev:server     # API on http://localhost:5000
```

Run the frontend (terminal 2):

```bash
npm run dev            # app on http://localhost:5173 (proxies /api to :5000)
```

Production build + single-server run:

```bash
npm run build          # outputs dist/
npm start              # Express serves API + dist/ on $PORT (default 5000)
```

Environment variables (see `.env.example`):

| Variable | Purpose | Default |
|---|---|---|
| `PORT` | API/server port | `5000` |
| `JWT_SECRET` | Token signing secret — **change in production** | dev placeholder |
| `VITE_API_URL` | API base URL for the frontend build (empty = same origin) | empty |
| `CLIENT_ORIGIN` | Allowed CORS origin | `*` |

## API Routes

| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | – | Health check |
| GET | `/api/categories` | – | List categories |
| GET | `/api/products?search=&category=&gender=&sort=&maxPrice=` | – | Search/filter/sort products |
| GET | `/api/products/:slug` | – | Product detail + related |
| POST | `/api/auth/register` | – | Create account, returns token |
| POST | `/api/auth/login` | – | Login, returns token |
| GET | `/api/auth/me` | User | Current user |
| POST | `/api/orders` | User | Place order (COD/UPI), validates stock |
| GET | `/api/orders/mine` | User | My orders |
| GET | `/api/admin/orders` | Admin | All orders |
| PATCH | `/api/admin/orders/:id` | Admin | Update order status |
| POST | `/api/admin/products` | Admin | Create product |
| PUT | `/api/admin/products/:id` | Admin | Update product |
| DELETE | `/api/admin/products/:id` | Admin | Delete product |

Example:

```bash
curl http://localhost:5000/api/products?category=hoodies\&sort=price-low
curl -X POST http://localhost:5000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@proshop.test","password":"Admin@123"}'
```

## Screenshots

_Add screenshots here after your first run:_

| Home | Product | Admin |
|---|---|---|
| `docs/home.png` | `docs/product.png` | `docs/admin.png` |

## Deployment

**Frontend on Vercel (static):**
1. Import the GitHub repo in Vercel — framework preset **Vite**, build `npm run build`, output `dist`.
2. `vercel.json` already contains the SPA rewrite so deep links like `/product/...` work.
3. The catalog falls back to bundled seed data, so the storefront works even without the API. Auth/checkout/admin need the backend.

**Backend (full-stack):** deploy the whole repo to any Node host (Render, Railway, Fly.io, a VPS):
- Build command: `npm install && npm run build`
- Start command: `npm start`
- Set `JWT_SECRET` (and `PORT` if required by the host).
- Express serves both the API and the built frontend from one origin.

**Split deployment:** host the API separately, then set `VITE_API_URL=https://your-api.example.com` in Vercel before building the frontend, and `CLIENT_ORIGIN=https://your-frontend.example.com` on the API.

## Roadmap / Production Notes

- Replace the in-memory store with MongoDB/Postgres and persist orders/users
- Connect a real UPI gateway (Razorpay/PhonePe) — checkout currently marks UPI as pending
- Add product image uploads (Cloudinary/S3) instead of CSS gradient visuals
- Email/SMS order confirmations, password reset, reviews & ratings submission
- Rate limiting + helmet + request validation hardening

## License

MIT — free to use for learning and portfolio projects.
