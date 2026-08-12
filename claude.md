# Pants Masters — Jeans/Pants Factory E-Commerce Website

> **Brand:** "Pants Masters" (previously "Denim Masters")
> **Tagline:** Premium Pants for Every Occasion
> **Business:** Pants manufacturing factory since 1995. B2B + B2C. India-based.

---

## Tech Stack Overview

| Layer       | Technology                                              |
|-------------|--------------------------------------------------------|
| Frontend    | Vanilla HTML + CSS + JavaScript (ES Modules), served via `npx serve` |
| Backend     | Node.js + Express.js                                   |
| Database 1  | **MongoDB** (via Mongoose) — products catalog          |
| Database 2  | **PostgreSQL** (via `pg` driver, raw SQL) — users, auth, orders, payments, inquiries |
| Auth        | JWT (jsonwebtoken) + bcryptjs, Google OAuth (Identity Services) |
| Dev tool    | nodemon (auto-restart backend)                         |
| Fonts       | Google Fonts — Inter + Playfair Display                |
| Icons       | Font Awesome 6.4                                       |

---

## Project Structure

```
jeans-factory-website/
├── backend/
│   ├── .env                      # Environment variables (ports, DB creds, JWT secret)
│   ├── server.js                 # Express entry point — connects DBs, registers routes
│   ├── package.json              # Backend deps
│   ├── config/
│   │   ├── db.js                 # MongoDB connection (mongoose.connect)
│   │   └── pg.js                 # PostgreSQL connection (pg.Pool) + auto-create all tables
│   ├── database/
│   │   ├── connection.js         # Prisma + Mongoose dual-DB manager (NOT actively used by server.js)
│   │   ├── mongodb/
│   │   │   ├── models.js         # MongoDB model definitions (alternate location)
│   │   │   └── seed.js           # Seed script for MongoDB products
│   │   ├── postgresql/
│   │   │   ├── schema.sql        # Raw SQL schema for PostgreSQL tables
│   │   │   └── seed.sql          # Seed data for PostgreSQL
│   │   └── prisma/
│   │       └── schema.prisma     # Prisma schema (NOT actively used — raw pg driver is used instead)
│   ├── middleware/
│   │   └── authMiddleware.js     # JWT verification middleware (Bearer token)
│   ├── models/                   # Mongoose models (active)
│   │   ├── Product.js            # name, category, description, price(string), image, badge, inStock
│   │   ├── Order.js              # customer, items[], totalAmount, payment, orderStatus (legacy Mongo model, NOT used currently)
│   │   └── Inquiry.js            # name, email, phone, subject, message, status (legacy Mongo model, NOT used currently)
│   └── routes/
│       ├── authRoutes.js         # POST /signup, /login, /google, GET /me (protected)
│       ├── productRoutes.js      # CRUD — GET all/one, POST, PUT, DELETE (uses MongoDB/Mongoose)
│       ├── orderRoutes.js        # POST / (create order+payment via PG transaction), GET /:id
│       └── inquiryRoutes.js      # POST /, GET /, PUT /:id (all PostgreSQL)
│
├── frontend/
│   ├── package.json              # Only has `npx serve` scripts
│   ├── serve.json                # Rewrites "/" → "/public/index.html"
│   ├── public/
│   │   └── index.html            # SPA entry point — single page with #hash routing
│   └── src/
│       ├── css/
│       │   └── styles.css        # Single monolithic CSS file (~47KB), all styles
│       ├── js/
│       │   ├── app.js            # Main SPA logic (~1050 lines) — routing, cart, checkout, product detail
│       │   ├── api.js            # API service layer — fetch calls to backend + auth token helpers
│       │   └── auth.js           # Legacy admin auth (hardcoded admin/denim2026) — NOT used by main app
│       ├── components/
│       │   ├── navbar.html       # Navbar template (fetched by navbar.js)
│       │   ├── navbar.js         # Renders navbar, handles cart sidebar, mobile menu, auth state
│       │   ├── productCard.html  # Product card template
│       │   ├── productCard.js    # Creates product card DOM elements from template
│       │   └── paymentProcessing.html  # Payment processing overlay
│       ├── pages/                # HTML page fragments (loaded via fetch, with inline JS fallbacks)
│       │   ├── home.html
│       │   ├── products.html
│       │   ├── contact.html
│       │   ├── checkout.html
│       │   ├── login.html
│       │   ├── orderSuccess.html
│       │   └── admin.html        # Placeholder admin page
│       └── assets/
│           ├── pants/            # 13 product images (PNG, ~450-660KB each)
│           ├── jeans/            # 6 legacy jeans images + .gitkeep
│           └── about/            # Empty directory
│
└── package-lock.json             # Root-level (minimal)
```

---

## How to Run

```bash
# Terminal 1 — Backend (port 5000)
cd backend
npm install
npm run backend          # uses nodemon → auto-restarts on changes

# Terminal 2 — Frontend (port 3000)
cd frontend
npm run frontend         # npx serve -l 3000 -c serve.json
```

**Backend URL:** `http://localhost:5000`
**Frontend URL:** `http://localhost:3000`

---

## Environment Variables (backend/.env)

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/jeans-factory

PG_HOST=localhost
PG_PORT=5432
PG_DATABASE=Pant_Manufacturing
PG_USER=postgres
PG_PASSWORD=Sai@9845

JWT_SECRET=pants_masters_jwt_secret_key_2026_change_in_production

GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID_HERE
GOOGLE_CLIENT_SECRET=YOUR_GOOGLE_CLIENT_SECRET_HERE
```

---

## Database Architecture

### MongoDB (Mongoose)
**Used for:** Product catalog only
- **Database:** `jeans-factory`
- **Collection:** `products`
- **Schema fields:** `name, category, description, price (String!), image, badge, inStock, timestamps`
- **Note:** `price` is stored as a string like `"1,800"` (comma-formatted). Parse with `parseInt(price.replace(/,/g, ''))`.

### PostgreSQL (raw `pg` driver, NOT Prisma)
**Used for:** Users, Auth, Orders, Payments, Inquiries
- **Database:** `Pant_Manufacturing`
- **Tables auto-created on startup** via `config/pg.js → initPG()`:
  - `users` — UUID PK, email (unique), password_hash, full_name, phone (unique), role, google_id, auth_provider, created_at
  - `addresses` — UUID PK, user_id FK → users, street, city, states, pincode, country
  - `orders` — UUID PK, user_id FK → users (nullable), customer_name, customer_email, customer_phone, address fields, total_amount, order_status, created_at
  - `order_items` — UUID PK, order_id FK → orders, product_id, product_name, price, quantity, image
  - `payments` — UUID PK, order_id FK → orders, method, amount, status, transaction_id, created_at
  - `inquiries` — UUID PK, name, email, phone, subject, message, status, created_at, updated_at

**Important:** The `database/prisma/schema.prisma` and `database/connection.js` (Prisma-based) exist but are **NOT actively used**. The app uses raw `pg` Pool queries everywhere.

---

## API Routes

### Auth (`/api/auth`) — PostgreSQL
| Method | Endpoint      | Auth     | Description                                |
|--------|---------------|----------|--------------------------------------------|
| POST   | `/signup`     | Public   | Register with email/phone + password       |
| POST   | `/login`      | Public   | Login with identifier (email or phone) + password |
| POST   | `/google`     | Public   | Google OAuth — decodes JWT, creates/links account |
| GET    | `/me`         | Bearer   | Get current user profile                   |

- **Password hashing:** bcryptjs, 12 salt rounds
- **JWT payload:** `{ id, email, fullName, role }`, expires in 7 days
- **Login accepts:** email OR phone as `identifier` field

### Products (`/api/products`) — MongoDB
| Method | Endpoint     | Auth   | Description              |
|--------|-------------|--------|--------------------------|
| GET    | `/`         | Public | Get all in-stock products |
| GET    | `/:id`      | Public | Get single product        |
| POST   | `/`         | Public | Create product (no auth!) |
| PUT    | `/:id`      | Public | Update product            |
| DELETE | `/:id`      | Public | Delete product            |

**⚠️ No auth on product write routes — needs protection for production!**

### Orders (`/api/orders`) — PostgreSQL
| Method | Endpoint   | Auth   | Description                                    |
|--------|-----------|--------|-------------------------------------------------|
| POST   | `/`       | Public | Create order + items + payment (PG transaction) |
| GET    | `/:id`    | Public | Get order with items and payment details        |

- Uses `BEGIN/COMMIT/ROLLBACK` transaction
- **Payment:** Simulated (95% success rate, generates fake TXN IDs)
- Payment methods: `card, upi, netbanking, cod`
- Order statuses: `placed, confirmed, shipped, delivered, cancelled`

### Inquiries (`/api/inquiries`) — PostgreSQL
| Method | Endpoint   | Auth   | Description                |
|--------|-----------|--------|----------------------------|
| POST   | `/`       | Public | Submit new inquiry          |
| GET    | `/`       | Public | List all inquiries (admin)  |
| PUT    | `/:id`    | Public | Update inquiry status       |

---

## Frontend Architecture

### SPA Router (Hash-based)
The app is a **single-page application** using `window.location.hash` for routing:
- `#home` → Home page (hero + about + featured products)
- `#products` → Product listing with category filters + carousel
- `#product/:id` → Product detail page (PDP)
- `#contact` → Contact/inquiry form
- `#checkout` → Checkout page (requires login + non-empty cart)
- `#login` → Login/Signup page (tabs + Google OAuth button)

### Key Frontend Patterns

1. **Page Loading:** Pages are fetched as HTML fragments from `src/pages/` via `fetch()`. If fetch fails, inline HTML fallbacks in `app.js` are used.

2. **Cart:** Stored in `localStorage` as `dm_cart`. Cart sidebar in navbar.

3. **Auth tokens:** Stored in `localStorage`:
   - `pm_auth_token` — JWT string
   - `pm_auth_user` — JSON user object

4. **Product data:** First tries API (`getProducts()`), falls back to `LOCAL_PRODUCTS` array (12 hardcoded products) if API is unavailable.

5. **Components:** `navbar.js` and `productCard.js` load their HTML templates via `fetch()` and clone them for rendering.

6. **Scroll animations:** IntersectionObserver-based `.reveal` → `.visible` class toggle.

7. **Checkout flow:**
   - Requires login (redirects to `#login` if not)
   - Shipping form + payment method selector (card/upi/netbanking/cod)
   - Card form has live card preview animation
   - Shows processing overlay → places order via API → renders success page
   - **Auto-opens WhatsApp** with formatted receipt on order success

8. **Currency format:** `Rs. X,XXX` (Indian Rupees, `toLocaleString('en-IN')`)

### Product Categories
- Formal
- Chinos
- Casual
- Tailored

### 12 Local Fallback Products
Navy Formal Trousers, Khaki Classic Chinos, Sage Green Trousers, Teal Blue Casual Chinos, Teal Formal Suit Pants, Navy Tailored Fit, Steel Blue Slim Chinos, Chocolate Brown Trousers, Navy Folded Chinos, Sage Green Folded Chinos, Khaki Pleated Trousers, Dark Teal Slim Pants

---

## Key Design Details

- **Color scheme:** Dark/premium aesthetic with glassmorphism effects
- **Typography:** Inter (body) + Playfair Display (headings)
- **Animations:** CSS-based scroll reveal, carousel with 3D perspective transforms, toast notifications
- **Layout:** Responsive grid-based, mobile hamburger menu with cart sidebar
- **Single CSS file:** `styles.css` (~47KB) — monolithic, no CSS framework

---

## Known Issues / Tech Debt

1. **No auth on product/order/inquiry write routes** — anyone can create/modify/delete
2. **Payment is simulated** — no real payment gateway (Razorpay/Stripe) integration
3. **Google OAuth:** Client ID not configured (`YOUR_GOOGLE_CLIENT_ID_HERE`)
4. **Prisma exists but unused** — `database/prisma/schema.prisma` and `database/connection.js` are dead code. Raw `pg` queries are used everywhere.
5. **Legacy Mongoose models for Order/Inquiry** — `models/Order.js` and `models/Inquiry.js` exist but routes use PostgreSQL directly
6. **Legacy auth module** — `src/js/auth.js` has hardcoded admin credentials (`admin/denim2026`) but isn't used by the main app
7. **Product price is a string** — stored as `"1,800"` in MongoDB, must be parsed client-side
8. **No image upload** — product images are local PNGs in `assets/pants/`
9. **Admin page is a placeholder** — `pages/admin.html` is essentially empty
10. **`database/` folder** has alternate schemas/seeds that may be out of sync with `config/pg.js`

---

## Dependencies

### Backend (`backend/package.json`)
```json
{
  "bcryptjs": "^3.0.3",
  "cors": "^2.8.5",
  "dotenv": "^16.3.1",
  "express": "^4.18.2",
  "jsonwebtoken": "^9.0.3",
  "mongoose": "^7.6.3",
  "pg": "^8.21.0"
}
// devDependencies: nodemon ^3.0.1
```

### Frontend
No npm dependencies — uses `npx serve` for static file serving.
External CDN: Google Fonts, Font Awesome 6.4.

---

## Quick Reference

- **Backend entry:** `backend/server.js`
- **Frontend entry:** `frontend/public/index.html` → loads `src/js/app.js`
- **All styles:** `frontend/src/css/styles.css`
- **API base URL (in frontend):** `http://localhost:5000/api`
- **MongoDB database name:** `jeans-factory`
- **PostgreSQL database name:** `Pant_Manufacturing`
- **JWT secret:** set in `.env`
- **Cart localStorage key:** `dm_cart`
- **Auth localStorage keys:** `pm_auth_token`, `pm_auth_user`
