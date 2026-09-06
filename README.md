# 🐾 Royal Pet Store

![Python](https://img.shields.io/badge/Python-3.11%2B-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-black?logo=fastapi)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)

A full-stack e-commerce platform for pet supplies, built end-to-end from database design to a fully protected admin dashboard — as a hands-on AI/software engineering internship project.

> Browse → Add to cart → Checkout → Track orders → Full admin management. Every layer (models → schemas → services → routers on the backend, and services → context → routes → pages on the frontend) was built and documented deliberately, with every architectural decision reasoned through rather than defaulted into.

---

## 📖 Table of contents

- [Overview](#-overview)
- [Screenshots](#-screenshots)
- [Tech stack](#-tech-stack)
- [Features](#-features)
- [Architecture](#-architecture)
- [Design patterns & database design rationale](#-design-patterns--database-design-rationale)
- [Database schema](#-database-schema)
- [Authentication & security](#-authentication--security)
- [API reference](#-api-reference)
- [Frontend routes](#-frontend-routes)
- [Project structure](#-project-structure)
- [Getting started](#-getting-started)
- [Development workflow](#-development-workflow)
- [Known limitations](#-known-limitations-by-design)
- [Lessons learned](#-lessons-learned)
- [Key engineering decisions](#-key-engineering-decisions)

---

## 🔎 Overview

| | |
|---|---|
| **Project** | Royal Pet Store — an online store for pet products |
| **Type** | Full-stack learning project (AI/Software Engineering internship) |
| **Goal** | Build genuine, deep understanding of every architectural decision — not just ship features |
| **Status** | Core flow complete end-to-end: browsing, auth, cart, checkout, order tracking, and a full admin dashboard |

---

## 📸 Screenshots

| Login | Register |
|---|---|
| ![Login](./docs/screenshots/1.png) | ![Register](./docs/screenshots/2.png) |

| Storefront | 
|![Products page](./docs/screenshots/3.png) |

| Product listing | Profile |
|---|---|
| ![Products page](./docs/screenshots/4.png) | ![Profile page](./docs/screenshots/7.png) |

| Cart | Checkout |
|---|---|
| ![Cart page](./docs/screenshots/5.png) | ![Checkout](./docs/screenshots/6.png) |

| Admin dashboard | Admin dashboard |
|---|---|
| ![Products page](./docs/screenshots/products.png) | ![Orders page](./docs/screenshots/orders.png) |

> Place your image files under `docs/screenshots/` with the filenames above, or update the paths to match your own naming.

---

## 🛠 Tech stack

| Layer | Technology | Why |
|---|---|---|
| Frontend | React (via Vite) | Faster dev/build cycle than CRA, which is no longer officially recommended |
| Styling | Tailwind CSS v4 | CSS-first config (`@theme` in `index.css`, not `tailwind.config.js`); most in-demand styling skill for React roles |
| HTTP client | axios | Built-in support for `withCredentials` (required for cookie-based auth), unlike `fetch` |
| Routing | react-router-dom v7 | Standard routing library for React |
| Linting | ESLint | Chosen over the newer Oxlint for its far larger ecosystem and documentation — a deliberate trade-off of raw speed for maintainability on a learning project |
| Backend | FastAPI (Python) | Async-ready, automatic request validation via Pydantic |
| Database | PostgreSQL via **Supabase** | Cloud Postgres — local install wasn't an option on a locked-down company machine |
| DB connection | **Session Pooler** (not Direct Connection) | Company network is IPv4-only; Supabase's direct connection defaults to IPv6 |
| ORM | SQLAlchemy | Standard ORM for FastAPI projects |
| Migrations | Alembic | Structured, reversible schema changes |
| Auth | JWT in an **httpOnly cookie** (not `localStorage`, not a Bearer header) | Protects the token from XSS — a deliberate best-practice choice over the simpler alternative |
| Fonts/icons | Be Vietnam Pro + Noto Sans Arabic (self-hosted via `@fontsource`), Material Symbols (self-hosted) | Full offline availability, no CDN dependency |

### Exact versions used

| Package | Version |
|---|---|
| React | 19 |
| Vite | 8 |
| Tailwind CSS | 4.3.3 |
| react-router-dom | 7 |
| bcrypt | 4.0.1 (pinned — see [Lessons learned](#-lessons-learned)) |

---

## ✨ Features

### 🔐 Authentication
- Register, login, logout, and "who am I" (`/auth/me`) — all cookie-based, no tokens ever touch `localStorage` or JavaScript
- Every new account is created as a **customer** — there is no way to self-register as an admin; promotion to admin is a manual, deliberate action
- Jordanian phone number validation on the frontend (register & checkout forms)

### 📦 Categories & 🏷️ Brands
- Full CRUD, public reads / admin-only writes
- Deletion is blocked with a clear Arabic error message if a category or brand still has products attached — not a raw database error

### 🛍️ Products
- Full CRUD with manual foreign-key validation (category/brand must exist) before any database write
- Soft-hide instead of hard delete (`is_active`), so a discontinued product doesn't break historical orders
- Category, price, and brand filters on the storefront

### 🛒 Cart
- One cart per user, created lazily on the first item added (not at registration)
- Adding an already-present product **merges quantities** instead of creating a duplicate row (enforced at the database level via a unique constraint)
- Stock is checked against the **combined** quantity, not just the new addition
- Setting quantity to 0 removes the item automatically
- Live cart badge in the header, backed by a dedicated `CartContext`

### 💳 Checkout & orders
- An order is a **snapshot**, built entirely from the *server-side* cart — the frontend only sends `shipping_address`, `payment_method`, and `phone`. Prices, products, and quantities are never trusted from the client.
- **All-or-nothing** validation: if a single item lacks stock, the entire order is rejected before anything is written
- Prices are frozen at `price_at_purchase` — a later price change never rewrites a past invoice
- Stock is decremented and the cart is cleared atomically as part of the same transaction
- Delivery-method pricing (standard vs express) is a frontend display calculation only — not stored or enforced by the backend
- Cash-on-delivery only — no real payment gateway integration

### 📋 Order management
- Customers see their own order history and status
- Admins see all orders (`GET /orders/admin/all`) and can update status through a fixed set of values (`pending` / `shipped` / `delivered` / `cancelled`) via a dropdown, never free text

### 🛠️ Admin dashboard
- Protected by `AdminRoute` (checks `role_id === 2`), with its own layout (`AdminLayout`) — no public header, dedicated sidebar
- Four management pages, same pattern throughout: real data table + search + modal for create/edit + confirm-before-delete
  - `/admin/categories`, `/admin/products` (with live stats: total, active, low-stock alert under 5 units), `/admin/brands`, `/admin/orders` (status filter + inline status change)

### 🎨 Design system
- Full RTL layout (`dir="rtl"`) with technical terms kept in English where natural
- Royal Blue + Terracotta color system, applied through Tailwind v4's CSS-first `@theme`
- Every unsupported-by-data UI element (star ratings, "best seller" badges, fake stats, filters for data that doesn't exist) was deliberately removed — the UI only shows what the database actually holds

---

## 🏗 Architecture

**Backend — strict separation of concerns, four layers:**

```
Router          → HTTP layer only: parses input, calls a service, translates errors to HTTP status codes
   ↓
Service         → All business logic: validation, database writes, Arabic error messages
   ↓
Model           → SQLAlchemy table definitions + relationships
   ↓
Database        → PostgreSQL (Supabase)
```

A router **never** touches the database directly — it only ever calls into `services/`. This keeps validation, error handling, and business rules in exactly one place per feature.

**Frontend — matching layered flow:**

```
services/*.js     → thin axios wrappers, one per resource, all calling shared api.js
   ↓
context/*.jsx      → app-wide state (AuthContext, CartContext), each with a hook (useAuth, useCart)
   ↓
routes/*.jsx        → ProtectedRoute (logged-in) / AdminRoute (role_id === 2) gate access
   ↓
pages/*.jsx          → actual screens, composed from the layers above
```

**Cross-cutting principles applied throughout:**
- **Fail fast** — Pydantic Settings refuses to start the app at all if a required env var (`DATABASE_URL`, `SECRET_KEY`) is missing, instead of failing obscurely later
- **No circular imports** — `Base` lives in its own file (`db/base.py`), separate from the `engine`/`SessionLocal` in `db/database.py`
- **Ownership checks on every mutation** — cart and order operations always filter by the authenticated user's ID *and* the resource's own foreign key together, so no user can touch another user's data by guessing an ID

---

## 🧩 Design patterns & database design rationale

Named explicitly here because recognizing *which* established pattern a piece of code already follows was as much a part of this project as writing the code itself.

| Pattern | Where it's used in this project |
|---|---|
| **Layered Architecture** | Router → Service → Model → Database (the entire backend) |
| **Service Layer Pattern** | All business logic (validation, persistence, Arabic error messages) lives in `services/`, separate from the HTTP layer |
| **Dependency Injection** | `Depends(get_db)`, `Depends(get_current_user)`, `Depends(require_admin)` |
| **DTO Pattern** | Pydantic schemas (`Create` / `Update` / `Response`) kept fully separate from the SQLAlchemy models |
| **Snapshot Pattern** | `OrderItem.price_at_purchase` — a frozen copy of the price at purchase time, immune to later product-price changes |
| **Provider Pattern (React Context API)** | `AuthContext`, `CartContext` — app-wide state |
| **Custom Hook Pattern** | `useAuth`, `useCart` — encapsulate access to their respective Context |
| **Route Guard Pattern** | `ProtectedRoute`, `AdminRoute` — access control via component composition |
| **Layout Pattern (nested routes)** | `PublicLayout` vs `AdminLayout` |

**Database-level constraints, not just app-level checks:**
- `cart_items` has a `UNIQUE(cart_id, product_id)` constraint — quantity-merging on add-to-cart is guaranteed correct at the database level, not only by application logic that could be bypassed
- `carts` has a `UNIQUE(user_id)` constraint — one cart per user is enforced by the schema itself, not just by convention in the code

---

## 🗄 Database schema

9 tables, each reviewed against "why does this exist, is it essential for the MVP, and what's the simplest alternative" before being coded:

| Table | Key decision |
|---|---|
| `roles` | A real table, not an enum — deliberate flexibility even though only `customer`/`admin` exist today. Seeded once via `seed_roles.py` (`1=customer`, `2=admin`) |
| `brands` | Minimal (`name` only), optional on a product |
| `categories` | Classifies by **product type** (food/accessories/medicine), not by pet type |
| `users` | Linked to `roles` via `role_id`; no self-delete-account feature |
| `products` | Category required, brand optional, single image, soft-hide via `is_active` instead of hard delete |
| `carts` | Kept as its own table rather than merged into `cart_items` — one cart per user, enforced by a `unique` constraint on `user_id` |
| `cart_items` | `UNIQUE(cart_id, product_id)` — makes quantity-merging mandatory at the database level, not just app logic |
| `orders` | Three independent enum columns — `order_status`, `payment_method`, `payment_status` — because each changes independently |
| `order_items` | `price_at_purchase` freezes the price at purchase time; no unique constraint (an order is a fixed snapshot, never edited) |

**Deliberately excluded** (documented trade-offs, not oversights): pet-type table, wishlist, coupons, reviews, SKU codes, a dedicated inventory-management system. Integer primary keys throughout, not UUIDs.

---

## 🔒 Authentication & security

- **JWT stored in an httpOnly cookie**, not `localStorage` and not an `Authorization` header — this was a deliberate migration away from a Bearer-token-based first version, specifically to keep the token unreachable from JavaScript even in the event of an XSS bug.

```python
response.set_cookie(
    key="access_token",
    value=token,
    httponly=True,     # invisible to JavaScript
    secure=False,       # True once deployed behind real HTTPS
    samesite="lax",      # baseline CSRF protection
    max_age=60 * 30,     # 30-minute session
)
```

- **`CORSMiddleware`** is configured with an explicit `allow_origins=["http://localhost:5173"]` rather than `"*"` — required because `allow_credentials=True` (needed for cookies) is incompatible with a wildcard origin.
- **`get_current_user`** reads the cookie, decodes the JWT, and loads the user — raises `401` on anything invalid.
- **`require_admin`** wraps `get_current_user` and additionally checks `role_id == 2` — raises `403` if the user is authenticated but not an admin.
- **Dependency chaining**: `require_admin` doesn't duplicate any logic — it depends directly on `get_current_user`, so authentication and authorization are two independently testable layers, not one merged check.
- **`AdminRoute` on the frontend doesn't redirect a non-admin away** — it renders an inline "not authorized" message instead, inside the normal page shell. A deliberate choice over a silent redirect that could confuse a logged-in user about why they landed elsewhere.
- **401 vs 403, applied consistently**: 401 means "I don't know who you are"; 403 means "I know who you are, but you can't do this."
- **Every cart/order mutation double-filters by both the resource ID and the authenticated user's ID together** — never trusts the ID alone — closing the door on one user guessing another user's `cart_item_id` or `order_id`.
- Passwords are hashed with `bcrypt` via `passlib` — never stored or compared in plain text.

---

## 📡 API reference

All endpoints are prefixed as shown; all mutating endpoints (`POST`/`PUT`/`DELETE`) require authentication, and admin-only ones are marked.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Create a customer account |
| POST | `/auth/login` | Public | Authenticate, sets the httpOnly cookie |
| POST | `/auth/logout` | Public | Clears the cookie |
| GET | `/auth/me` | Logged-in | Current user's data |
| GET | `/categories/`, `/categories/{id}` | Public | List / get a category |
| POST, PUT, DELETE | `/categories/...` | **Admin** | Manage categories |
| GET | `/brands/`, `/brands/{id}` | Public | List / get a brand |
| POST, PUT, DELETE | `/brands/...` | **Admin** | Manage brands |
| GET | `/products/`, `/products/{id}` | Public | List / get a product |
| POST, PUT, DELETE | `/products/...` | **Admin** | Manage products |
| GET | `/cart/` | Logged-in | Current user's cart |
| POST | `/cart/items` | Logged-in | Add an item (merges if it already exists) |
| PUT | `/cart/items/{id}?quantity=X` | Logged-in | Update quantity (0 removes the item) |
| DELETE | `/cart/items/{id}` | Logged-in | Remove an item |
| POST | `/orders/checkout` | Logged-in | Build an order from the current cart |
| GET | `/orders/` | Logged-in | Current user's orders |
| GET | `/orders/admin/all` | **Admin** | Every order, all users |
| PUT | `/orders/{id}/status` | **Admin** | Change order status |

---

## 🧭 Frontend routes

| Page | Path | Access |
|---|---|---|
| Home | `/` | Public |
| Login / Register | `/login`, `/register` | Public |
| Products (with category/price/brand filters) | `/products?category=ID` | Public |
| Cart | `/cart` | Logged-in |
| Checkout | `/checkout` | Logged-in |
| My orders | `/orders` | Logged-in |
| Profile | `/profile` | Logged-in |
| Admin dashboard | `/admin/*` | Admin only |

---

## 📁 Project structure

```
store-project/
├── start-dev.ps1                        # launches backend + frontend together
│
├── backend/
│   ├── requirements.txt, alembic.ini, seed_roles.py
│   ├── alembic/versions/                # schema migrations (initial tables, add phone to orders)
│   ├── tests/                           # check_tables.py, test_security.py
│   └── app/
│       ├── main.py                      # FastAPI app, CORS, router registration
│       ├── core/                        # config.py, security.py, dependencies.py
│       ├── db/                          # base.py, database.py
│       ├── models/                      # 9 SQLAlchemy models
│       ├── schemas/                     # Pydantic request/response models
│       ├── services/                    # all business logic
│       └── routers/                     # HTTP endpoints only
│
└── frontend/
    └── src/
        ├── context/                     # AuthContext, CartContext
        ├── hooks/                       # useAuth, useCart
        ├── routes/                      # AppRoutes, ProtectedRoute, AdminRoute
        ├── components/                  # layout/ (Header, PublicLayout, AdminLayout), common/ (Avatar, Modal)
        ├── services/                    # one axios wrapper per resource
        ├── utils/                       # categoryStyle.js
        └── pages/                       # Home, Login, Register, Products, Cart, Checkout,
                                          # Orders, Profile, Admin* (Categories/Products/Brands/Orders)
```

---

## 🚀 Getting started

### Prerequisites
- Python 3.11+, Node.js 18+, a Supabase project (or any PostgreSQL instance)

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt
```

Create `backend/.env` (see `.env.example`):
```
DATABASE_URL=postgresql://...        # Supabase Session Pooler connection string
SECRET_KEY=your-secret-key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

```bash
alembic upgrade head          # apply migrations
python seed_roles.py          # seed roles: 1=customer, 2=admin
uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev                   # must stay on port 5173 — it's hardcoded into the backend CORS config
```

### Both at once
```powershell
./start-dev.ps1
```

> ⚠️ Promoting a user to admin is a manual step: update `role_id` to `2` directly in the Supabase table editor. There is no self-serve admin signup, by design.

---

## 🔄 Development workflow

- Built and iterated on across **two machines** (a work laptop and a personal one), synced via `git push`/`git pull` on a private GitHub repo
- `venv/`, `node_modules/`, and `.env` are **never committed** — each machine recreates them locally (`pip install -r requirements.txt`, `npm install`, and a manually re-created `.env`)
- `backend/` and `frontend/` live in a single monorepo, sharing one `.gitignore` and one commit history
- Every logical unit of work — a schema, a service, a router, a frontend page — is its own commit with a descriptive message, rather than one large commit per session

---

## ⚠️ Known limitations (by design)

- **No real payment gateway** — cash on delivery only; integrating a payment provider was out of scope for a learning-focused backend
- **No real image upload** — `image_url` is a plain text link, avoiding the added complexity of file storage/CDN handling for a first full-stack project
- **Delivery fees are a frontend-only display calculation**, not stored or validated server-side
- **The admin orders table shows `user_id` only**, not the customer's name/email — the endpoint doesn't currently join user data
- **Cart quantity does not reserve stock** — it's a soft check performed again at checkout

---

## 📚 Lessons learned

A few hard-won debugging lessons worth documenting on their own, since each one cost real time to root-cause and taught a principle that generalizes well beyond this project:

### 1. `localhost` and `127.0.0.1` are *not* the same origin
The cookie-based login worked (`200 OK`, `Set-Cookie` present) but the cookie never actually landed in the browser. The frontend was calling the API at `127.0.0.1:8000` while it was itself served from `localhost:5173`, and the backend's CORS was configured for `localhost:5173`. The browser treats these as **different origins**, so the request was cross-site — and `samesite="lax"` silently refused to set the cookie. **Fix:** pick one hostname (`localhost`) and use it everywhere — `baseURL`, CORS `allow_origins`, and the dev server — with zero exceptions.

### 2. A byte-order mark (BOM) can make an env var look "missing" and "unknown" at the same time
After moving the project to a second machine and recreating `.env` by hand, Pydantic Settings threw both `DATABASE_URL Field required` **and** `Extra inputs are not permitted` for what looked like an identical file. The cause: the new `.env` was saved with a UTF-8 BOM (three invisible bytes at the very start of the file), which silently turns the first key into `\ufeffDATABASE_URL` — a name that matches nothing in the settings model, while the "real" `DATABASE_URL` the code expects appears to not exist at all. **Fix:** re-save `.env` as plain UTF-8 without a BOM.

### 3. Pin transitive dependencies that break on upgrade
`bcrypt`'s newer major versions (5.x) dropped an internal attribute that `passlib` relies on to detect the backend version, causing password hashing to fail with an unrelated-looking error. **Fix:** pin `bcrypt==4.0.1` explicitly in `requirements.txt` rather than trusting the latest resolvable version.

---

## 🎓 Key engineering decisions

- **Separation of concerns everywhere**: routers never touch the database, services never format HTTP responses
- **Manual validation before database errors**: foreign keys (category/brand on a product) are checked explicitly, so the error message is precise instead of a raw `IntegrityError`
- **Ownership double-checks**: cart/order item mutations always filter by both the resource ID *and* the owning user's ID, closing the door on ID-guessing attacks between users
- **Snapshots over live references**: an order stores its own `price_at_purchase` and `shipping_address` at creation time, immune to later changes elsewhere in the database
- **Consistent, deliberate trade-offs**: every simplification (no reviews, no wishlist, integer IDs, no repository layer) was a documented choice sized for a learning project — not a shortcut taken by accident

---

*Built as part of an AI/software engineering internship — every layer explained, checked, and verified before moving to the next.*