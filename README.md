# PALKI COUTURE

A premium ready-to-wear eCommerce platform for women and men — traditional and
contemporary silhouettes, presented with a calm, editorial, minimalist aesthetic.

This is a **full-stack application**: a React single-page storefront, a
role-secured REST API, and a PostgreSQL database, plus a complete admin
dashboard that lets the store be managed **without touching any source code**.

---

## Contents

- [Feature overview](#feature-overview)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Local setup](#local-setup)
- [Environment variables](#environment-variables)
- [Seeding demo data](#seeding-demo-data)
- [Demo accounts](#demo-accounts)
- [Running the app](#running-the-app)
- [API overview](#api-overview)
- [Security notes](#security-notes)
- [Admin capabilities](#admin-capabilities)
- [Deployment](#deployment)

---

## Feature overview

**Storefront (17 pages)**

1. Homepage — hero, shop-by-category, new arrivals, best sellers, promo, philosophy, newsletter
2. Shop All — filterable, sortable, paginated catalog
3. Women — gender-locked catalog
4. Men — gender-locked catalog
5. Product Details — gallery, colour/size variant selection, stock, reviews
6. Search Results
7. Wishlist
8. Shopping Cart
9. Checkout — delivery details, payment method, server-verified totals
10. Login / 11. Registration
12. Customer Dashboard — profile, addresses, order history
13. Order Tracking — public tracking by order number
14. About Us / 15. Contact Us / 16. FAQ & Shipping Policy
17. Order Confirmation
18. 404

**Admin dashboard** — analytics overview, product & variant management,
categories, collections, orders (with status & payment updates), customers,
inventory, coupons, banners, editable site content, contact messages, and
review moderation.

---

## Tech stack

| Layer      | Technology |
| ---------- | ---------- |
| Frontend   | React 18, Vite 5, Tailwind CSS 3, React Router 6, Axios, React Hook Form + Zod, TanStack Query 5, Recharts, Lucide React |
| Backend    | Node.js, Express 4, layered architecture (routes / controllers / services / middleware / validators) |
| Database   | PostgreSQL + Prisma ORM 6 (schema-first, migrations, seed) |
| Auth       | JWT in HTTP-only cookies, bcrypt password hashing, role-based access (`CUSTOMER` / `ADMIN`) |
| Media      | Cloudinary (optional) with local `/uploads` disk fallback |
| Security   | helmet, CORS allowlist with credentials, express-rate-limit, Zod validation, server-authoritative pricing |

---

## Project structure

```
palki-couture/
├── client/                     # React + Vite storefront & admin dashboard
│   ├── src/
│   │   ├── components/         # ui kit, layout, product, home, admin
│   │   ├── context/            # Auth, Cart, Wishlist, UIContext, Content
│   │   ├── hooks/              # TanStack Query catalog hooks
│   │   ├── lib/                # api client, formatters
│   │   ├── pages/              # storefront pages
│   │   │   ├── account/        # customer dashboard
│   │   │   └── admin/          # admin dashboard pages
│   │   ├── App.jsx             # routes
│   │   └── main.jsx            # providers
│   └── .env.example
│
└── server/                     # Express REST API
    ├── prisma/
    │   ├── schema.prisma       # data model
    │   └── seed.js             # demo data
    ├── src/
    │   ├── config/             # env, prisma, cloudinary
    │   ├── controllers/        # request handlers
    │   ├── middleware/         # auth, validation, error handling
    │   ├── routes/             # API routes
    │   ├── services/           # cart & pricing logic
    │   ├── utils/              # serializers, settings, ids
    │   ├── validators/         # Zod schemas
    │   ├── app.js              # express app
    │   └── server.js           # entry point
    └── .env.example
```

---

## Local setup

**Prerequisites:** Node.js 18+ and a running PostgreSQL instance.

### 1. Backend

```bash
cd server
cp .env.example .env          # then edit DATABASE_URL and JWT_SECRET
npm install
npx prisma generate           # create the Prisma client
npx prisma migrate dev        # apply migrations to your database
npm run seed                  # load demo catalog, users, orders, content
npm run dev                   # start on http://localhost:5000
```

### 2. Frontend

```bash
cd client
cp .env.example .env          # leave VITE_API_URL empty for local development
npm install
npm run dev                   # start on http://localhost:5173
```

During development the Vite dev server **proxies** `/api` and `/uploads` to
`http://localhost:5000`, so HTTP-only auth cookies are always sent first-party.

---

## Environment variables

### Backend (`server/.env`)

| Variable | Required | Description |
| -------- | -------- | ----------- |
| `NODE_ENV` | no | `development` or `production` |
| `PORT` | no | API port (default `5000`) |
| `DATABASE_URL` | **yes** | PostgreSQL connection string |
| `JWT_SECRET` | **yes** | Long random string used to sign session tokens |
| `JWT_EXPIRES_IN` | no | Token lifetime (default `7d`) |
| `COOKIE_SECURE` | no | `true` in production (HTTPS) so cookies are `Secure` |
| `CLIENT_ORIGIN` | no | Comma-separated list of allowed browser origins |
| `DEFAULT_DELIVERY_CHARGE` | no | Seed default delivery charge (editable in admin) |
| `FREE_DELIVERY_THRESHOLD` | no | Seed default free-delivery threshold |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | no | Seeded administrator account |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | no | Enable Cloudinary uploads; blank falls back to local disk |
| `BKASH_*` / `NAGAD_*` | no | Payment gateway credentials — see [Payments](#payments) |

### Frontend (`client/.env`)

| Variable | Required | Description |
| -------- | -------- | ----------- |
| `VITE_API_URL` | prod | API origin (e.g. `https://api.example.com`). Leave empty in dev to use the proxy |
| `VITE_API_PROXY` | no | Override the dev proxy target (default `http://localhost:5000`) |

Never commit real `.env` files — they are already git-ignored.

---

## Seeding demo data

`npm run seed` creates:

- All categories and collections
- 26 products with 279 colour/size variants (realistic pricing in BDT)
- Coupons: `WELCOME10`, `EID500`, `FLAT15`
- Homepage banners and editable site content
- An administrator and demo customer accounts plus a few sample orders

**All seeded data is sample content only.** Prices, imagery, copy, contact
details and policies are placeholders intended to be replaced from the admin
dashboard or with real values.

---

## Demo accounts

| Role | Email | Password |
| ---- | ----- | -------- |
| Admin | `admin@palkicouture.test` | `Admin@12345` |
| Customer | `customer@palkicouture.test` | `Customer@123` |

> Change or remove these before going live. Override the admin credentials via
> the `ADMIN_*` environment variables before first seeding.

---

## Running the app

| Command | Where | What it does |
| ------- | ----- | ------------ |
| `npm run dev` | `server/` | Start API with nodemon (auto-reload) |
| `npm start` | `server/` | Start API (production) |
| `npx prisma studio` | `server/` | Browse the database |
| `npm run dev` | `client/` | Start Vite dev server |
| `npm run build` | `client/` | Produce a production bundle in `client/dist` |
| `npm run preview` | `client/` | Preview the production bundle locally |

Storefront: <http://localhost:5173> · Admin: <http://localhost:5173/admin>
API health check: <http://localhost:5000/api/health>

---

## API overview

All responses are JSON of the shape `{ success, data | user, message? , pagination? }`.

| Base route | Purpose |
| ---------- | ------- |
| `/api/auth` | register, login, logout, me, profile, password reset |
| `/api/products` | list, facets, detail by slug or id, reviews |
| `/api/categories`, `/api/collections` | catalog taxonomy |
| `/api/cart` | guest & user cart, items, coupon preview |
| `/api/wishlist` | saved products |
| `/api/addresses` | customer saved addresses |
| `/api/orders` | create order, my orders, order detail, public `/track` |
| `/api/coupons` | validate coupon codes |
| `/api/reviews` | submit & list product reviews |
| `/api/banners`, `/api/content` | storefront content, editable via admin |
| `/api/admin/*` | admin-only: dashboard, products, orders, customers, inventory, coupons, content, messages, reviews |
| `/api/upload` | image upload (Cloudinary or local) |

---

## Security notes

- Passwords are hashed with **bcrypt** (cost 12) and never returned by the API.
- Sessions use **HTTP-only, SameSite** cookies; `Secure` is enabled in production.
- **Role-based access control** gates every admin route (`requireAuth` + `requireAdmin`).
- All request bodies and query strings are validated with **Zod**; Prisma
  parameterisation protects against SQL injection.
- **Prices, discounts, delivery and totals are always recomputed on the server** —
  values sent by the browser are never trusted.
- Order creation runs inside a **database transaction** with an atomic,
  guarded inventory decrement; stock is restored on cancellation/refund.
- `helmet` sets secure headers, CORS is restricted to configured origins, and
  `express-rate-limit` throttles the API (with a stricter limit on auth).

### Payments

Cash on Delivery works immediately. **Online payments (bKash, Nagad, Card) are
not simulated.** The API records the chosen method and keeps the order awaiting
payment; a gateway is only wired once real merchant credentials are configured.
Until then the API refuses to mark an order as paid.

---

## Admin capabilities

Sign in as an admin and everything below is editable from `/admin` — no code
changes required:

- **Overview** — revenue, orders, customers, products, sales chart, status
  breakdown, low-stock alerts, best sellers
- **Products** — create/edit products, variants (colour, size, stock, price),
  images, flags (featured / new arrival / best seller)
- **Categories & Collections** — full CRUD with ordering and imagery
- **Orders** — search, filter, update status and payment, restock on cancel
- **Customers** — list, detail, activate/deactivate
- **Inventory** — quick per-variant stock adjustments and low-stock filtering
- **Coupons** — percentage or fixed discounts, limits, expiry
- **Banners** — homepage hero/section banners and placements
- **Content** — brand, announcement, contact, social, commerce settings
  (delivery charge & free threshold), homepage promo, about copy, policies,
  FAQ entries and newsletter copy
- **Messages** — contact-form submissions
- **Reviews** — approve/reject product reviews

---

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for a production checklist covering a
managed PostgreSQL database, environment configuration, migrations, building
and serving the frontend, cookies/CORS, Cloudinary, and payment-gateway wiring.

---

## License

MIT — see `server/package.json`. All demo content is illustrative and should be
replaced before commercial use.
