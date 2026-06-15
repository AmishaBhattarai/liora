# Liora — Intimate Apparel E-Commerce Website

**"Luxury that fits every curve."**

Liora is a full-stack e-commerce website for a Kathmandu, Nepal-based intimate
apparel brand selling bras, panties, plus-size essentials, night suits,
honeymoon sets and slippers, with delivery all over Nepal.

This package contains a complete storefront (multi-page, responsive,
vanilla HTML/CSS/JS), a small Node.js/Express API backend with a JSON-file
"database", and a simple admin panel for managing products and orders.

---

## 1. Project structure

```
liora/
├── backend/                # Express API + static file server
│   ├── data/                # JSON "database" (products, categories, orders)
│   ├── middleware/           # JWT auth middleware
│   ├── routes/               # /api/products, /api/categories, /api/orders, /api/admin
│   ├── scripts/              # CLI helper to generate admin password hash
│   ├── server.js             # App entry point — serves API + frontend
│   ├── .env.example           # Environment variable template
│   └── package.json
└── frontend/                # Static storefront (served by the backend)
    ├── index.html, shop.html, product.html, cart.html, checkout.html,
    │   order-success.html, about.html, contact.html
    ├── admin/                 # Admin login + dashboard
    ├── css/style.css           # Full design system
    ├── js/                     # Page logic (api.js, cart.js, main.js, ...)
    └── images/                 # Brand assets + product placeholder images
```

The frontend is plain HTML/CSS/JS with **no build step** — the backend serves
it directly as static files, and the same server exposes the JSON API under
`/api/*`.

---

## 2. Getting started

### Requirements
- Node.js 18+ and npm

### Install & configure

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and set:

- `PORT` — defaults to `4000`
- `JWT_SECRET` — change this to a long random string for production
- `ADMIN_USERNAME` — the admin login username (default `admin`)
- `ADMIN_PASSWORD_HASH` — generate this with the helper script below

### Set the admin password

```bash
node scripts/set-admin-password.js yourNewPassword
```

This prints a bcrypt hash — copy it into `ADMIN_PASSWORD_HASH` in `.env`.

> A demo password of **`liora123`** is already configured in this package for
> convenience. **Change it before deploying.**

### Run the server

```bash
npm start
```

Then open:

- **Storefront:** http://localhost:4000
- **Admin panel:** http://localhost:4000/admin/login.html
- **API:** http://localhost:4000/api/products

---

## 3. Storefront features

- **Home** — hero, trust band (USPs), category grid, bestsellers, brand
  story, testimonials, newsletter signup.
- **Shop** (`/shop.html`) — filter by category, price range and badges
  (Bestseller / New / Plus Size Friendly), live search, sort, and
  shareable URLs (e.g. `/shop.html?category=plus-size`).
- **Product detail** (`/product.html?id=1`) — image gallery, size/colour
  selection, quantity stepper, stock status, related products.
- **Cart** (`/cart.html`) — quantity controls, delivery-area-based fee
  estimate, free-delivery progress note.
- **Checkout** (`/checkout.html`) — shipping form with validation, payment
  method selection (Cash on Delivery, eSewa, Khalti, Bank Transfer), order
  summary.
- **Order success** (`/order-success.html?order=LIORA-2026-0001`) — order
  confirmation with full summary.
- **About** and **Contact** pages, including an order-tracking widget
  (`/contact.html#track`).

The cart is stored in the browser via `localStorage` and synced to the
backend when an order is placed.

---

## 4. Admin panel

Go to `/admin/login.html` and sign in with the username/password configured
in `.env` (demo: `admin` / `liora123`).

From the dashboard you can:

- **Products** — add, edit, and delete products (name, category, price,
  original price, stock, badge, sizes, colors, descriptions, rating, and a
  product image upload).
- **Orders** — view all orders and update their status (Pending → Confirmed
  → Shipped → Delivered, or Cancelled).

Uploaded images are saved to `frontend/images/products/` and served
directly by the storefront.

---

## 5. Replacing placeholder content

### Product images
Demo products use SVG placeholders in `frontend/images/products/`. To
replace them:

1. Upload a new image via the admin dashboard (drag a product image into the
   "Add/Edit Product" form), **or**
2. Manually drop image files into `frontend/images/products/` and update the
   `images` array for the relevant product in
   `backend/data/products.json` (or via the admin Edit form).

### Products & categories
All catalog data lives in:
- `backend/data/products.json`
- `backend/data/categories.json`

You can edit these files directly (server restart not required — they're
read on every request), or manage products through the admin dashboard.

### Brand assets
Logo, favicons and hero images live in `frontend/images/brand/`. Replace
these files (keeping the same filenames) to update the brand identity
site-wide.

---

## 6. Payments — eSewa & Khalti integration notes

The checkout currently records the **selected** payment method
(`cod`, `esewa`, `khalti`, `bank`) on the order, but does not process live
payments — eSewa and Khalti both require a merchant account and a redirect/
callback integration with their respective payment gateways.

To go live with real payments:

1. Register as a merchant with [eSewa](https://esewa.com.np) and/or
   [Khalti](https://khalti.com) to obtain API keys.
2. On the checkout page, when `esewa` or `khalti` is selected, redirect the
   customer to the gateway's payment page (passing the order total and a
   callback/return URL) **before** calling `POST /api/orders`, or create the
   order first with a `pending payment` status and confirm it once the
   gateway redirects back with a successful payment signature.
3. Add a server-side verification endpoint (e.g.
   `POST /api/orders/:id/verify-payment`) that calls the gateway's
   verification API and updates the order status accordingly.
4. Keep Cash on Delivery and Bank Transfer as-is — these require no gateway
   integration.

---

## 7. Tech stack

- **Backend:** Node.js, Express 5, JWT auth (jsonwebtoken), bcryptjs, multer
  (image uploads), JSON-file storage (no database server required).
- **Frontend:** Vanilla HTML, CSS and JavaScript (no framework/build step).
  Fonts: Playfair Display, Cormorant Garamond, Jost (Google Fonts).

---

## 8. Notes

- The JSON-file "database" (`backend/data/*.json`) is fine for demos and
  small catalogs. For production at scale, swap `backend/utils/db.js` for a
  real database (e.g. PostgreSQL, MongoDB) — the rest of the app only talks
  to the functions exported from that file.
- Delivery fees: free above **Rs 5,000**, otherwise Rs 100 (Kathmandu
  Valley) or Rs 150 (Outside Valley) — configurable in
  `backend/routes/orders.js` and `frontend/js/cart.js`.
