# PALKI COUTURE — Deployment Guide

This guide takes the app from a local checkout to a production deployment:
database, API, storefront, media, cookies/CORS and payments.

For local development, see [README.md](./README.md) instead.

---

## 1. Architecture

The project deploys as two independent pieces plus a database:

```
Browser ──► Static storefront (client/dist)  ──/api──►  Node/Express API  ──►  PostgreSQL
                                                        (server)              + Prisma
                                                        │
                                                        └──► Cloudinary (images, optional)
```

- The **frontend** is a static bundle (`npm run build` → `client/dist`). Serve
  it from any static host or CDN.
- The **backend** is a long-running Node process behind HTTPS.
- The **API** must be reachable by the browser. Simplest setup: serve the
  storefront and reverse-proxy `/api` (and `/uploads` if you use local storage)
  to the API so everything is same-origin.

---

## 2. Prerequisites

- Node.js 18+
- A managed PostgreSQL database (Neon, Supabase, RDS, Railway, etc.) or your own
- HTTPS for both the storefront and API (required for secure cookies)
- Optional: a Cloudinary account for hosted images

---

## 3. Database

1. Create a PostgreSQL database and copy its connection string.
2. Set `DATABASE_URL` in `server/.env` (add `?sslmode=require` if your provider
   requires TLS).
3. Apply migrations **without** touching schema:

   ```bash
   cd server
   npm ci
   npx prisma generate
   npx prisma migrate deploy
   ```

4. Seed **only** if you want the demo content in a fresh environment:

   ```bash
   npm run seed
   ```

   > For a real store, skip the demo seed and create your first admin by
   > setting `ADMIN_EMAIL` / `ADMIN_PASSWORD` and running the seed, then remove
   > the demo products from the admin dashboard. Alternately, insert an admin
   > row directly and change the password on first sign-in.

---

## 4. Backend service

Build command: `npm ci && npx prisma generate`
Start command: `npm start` (runs `node src/server.js`)

Set these environment variables in your host:

| Variable | Value |
| -------- | ----- |
| `NODE_ENV` | `production` |
| `PORT` | port your host expects (default `5000`) |
| `DATABASE_URL` | your production connection string |
| `JWT_SECRET` | a long random string (e.g. `openssl rand -hex 48`) |
| `JWT_EXPIRES_IN` | `7d` (or your preference) |
| `COOKIE_SECURE` | `true` |
| `CLIENT_ORIGIN` | `https://your-storefront-domain` (comma-separate multiple) |
| `DEFAULT_DELIVERY_CHARGE` | default delivery charge (editable in admin) |
| `FREE_DELIVERY_THRESHOLD` | default free-delivery threshold |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | optional — enable hosted uploads |
| `BKASH_*` / `NAGAD_*` | optional — only when real merchant credentials exist |

Notes:

- The server sets `trust proxy`, so it works correctly behind a proxy/load
  balancer and rate limiting sees real client IPs.
- If you rely on **local `/uploads`** storage, attach a persistent volume to
  that directory — otherwise uploaded images will be lost on redeploy. For
  production, prefer Cloudinary.

---

## 5. Frontend

1. Set the API origin for the build:

   ```
   VITE_API_URL=https://api.your-domain.com
   ```

   (Leave empty only if the API is reverse-proxied on the same origin under `/api`.)

2. Build:

   ```bash
   cd client
   npm ci
   npm run build      # outputs client/dist
   ```

3. Deploy `client/dist` to your static host (Netlify, Vercel, S3+CloudFront,
   Nginx, etc.).

### SPA routing

The storefront uses client-side routing, so configure a **fallback to
`index.html`** for unknown paths (history mode). Optionally add a `404.html`
that redirects to the app. Without this, deep links like `/product/amara-embroidered-set`
will 404 at the host level.

### Reverse proxy (recommended)

Serving the API under the same origin avoids CORS entirely and keeps cookies
first-party. Example Nginx fragment:

```nginx
server {
  listen 443 ssl;
  server_name your-domain.com;

  root /var/www/palki-couture/client/dist;
  index index.html;

  location / {
    try_files $uri $uri/ /index.html;   # SPA fallback
  }

  location /api/ {
    proxy_pass http://127.0.0.1:5000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }

  location /uploads/ {                  # only if using local image storage
    proxy_pass http://127.0.0.1:5000;
  }
}
```

If the API is on a **separate** origin, it must be listed in `CLIENT_ORIGIN`,
and the browser must allow third-party cookies — same-origin is strongly
preferred for reliable sessions.

---

## 6. Cookies, CORS & sessions

- Auth uses an **HTTP-only** cookie (`palki_token`). In production set
  `COOKIE_SECURE=true` so it is only sent over HTTPS, and use `SameSite=None`
  only when the API is on a different site (the server derives this from
  `COOKIE_SECURE`).
- `CLIENT_ORIGIN` is an allowlist — add every origin (including `www` and
  preview domains) that should reach the API with credentials.
- Sign-out clears the cookie; rotating `JWT_SECRET` invalidates all sessions.

---

## 7. Images

- **Cloudinary (recommended):** set the three `CLOUDINARY_*` variables. Uploads
  go to your Cloudinary account and are served by its CDN.
- **Local disk:** leave Cloudinary blank. Files are written to `server/uploads`
  and served at `/uploads/...`. Ensure a persistent volume and that your proxy
  forwards `/uploads`.

---

## 8. Payments

- **Cash on Delivery** is enabled out of the box.
- **bKash / Nagad / Card** are intentionally **not simulated**. The order is
  recorded with the chosen method and held as awaiting payment. Wire a real
  gateway only when you hold live merchant credentials, then implement the
  provider's create-payment + callback flow and flip the order to paid on a
  verified callback. Never mark payments successful client-side.

---

## 9. Post-deploy checklist

- [ ] `https://api.your-domain.com/api/health` returns `{"success":true,"status":"ok"}`
- [ ] Storefront loads over HTTPS; deep links work (SPA fallback configured)
- [ ] Sign-in sets an HTTP-only cookie and `/account` is reachable
- [ ] Admin sign-in reaches `/admin` and the dashboard chart renders
- [ ] Product images load (Cloudinary or `/uploads`)
- [ ] A test order can be placed; totals match between cart and confirmation
- [ ] CORS allowlist includes every production origin
- [ ] `JWT_SECRET` is long and unique; demo accounts removed or passwords changed
- [ ] Database backups scheduled
- [ ] Real business contact details and policies entered in **Admin → Content**

---

## 10. Common issues

| Symptom | Likely cause / fix |
| ------- | ------------------ |
| 401 after sign-in in production | API and storefront on different sites without `SameSite=None`/`Secure`; prefer same-origin proxy |
| CORS error in console | Storefront origin missing from `CLIENT_ORIGIN` |
| Deep links 404 | SPA fallback not configured on the static host |
| Uploaded images disappear after redeploy | Using local `/uploads` without a persistent volume; switch to Cloudinary |
| `P1001`/connection errors at boot | `DATABASE_URL` wrong or missing `sslmode=require` |
| Cookie not stored | Site not served over HTTPS (with `COOKIE_SECURE=true`) |
