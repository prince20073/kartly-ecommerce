# Kartly: E-Commerce Shopping and Management Platform

A full-stack e-commerce application: customers browse, search, filter, wishlist, add to cart, check out (Cash on Delivery or a *simulated* online payment) and track orders; administrators manage products, categories, customers and orders from a dashboard with charts.

| Layer | Technology |
|---|---|
| Frontend | React 18 (Vite), React Router 6, Axios, Bootstrap 5 + custom design system (HTML5/CSS3/JS), React Icons, Recharts |
| Backend | Node.js, Express.js REST API, express-validator, Helmet, CORS, Multer (image upload) |
| Primary DB | MongoDB + Mongoose (users, products, categories, orders) |
| Optional DB | MySQL (relational reporting copy of orders, used for SQL analytics) |
| Auth | JWT, bcrypt password hashing (`bcryptjs`), role-based access (user / admin) |

## 1. Software you need

1. **Node.js 18 or newer** (https://nodejs.org, LTS). Check with `node -v`
2. **VS Code** (https://code.visualstudio.com)
3. **One** of these for MongoDB:
   * **MongoDB Atlas** (free cloud, nothing to install, recommended), or
   * **MongoDB Community Server** installed locally, or
   * Nothing: use the built-in temporary in-memory mode (see 3C)
4. *(Optional)* MySQL 8 for the reporting module

## 2. Run it in VS Code (exact steps)

1. Unzip the project, then in VS Code: **File → Open Folder → `ecommerce-platform`**.
2. Open the terminal: **Terminal → New Terminal**.
3. Install everything (one command, takes 1-3 minutes):
   ```bash
   npm run install-all
   ```
4. Create the backend settings file:
   * Windows (PowerShell / CMD): `copy backend\.env.example backend\.env`
   * macOS / Linux: `cp backend/.env.example backend/.env`
5. Set up MongoDB (pick A, B or C below), then load demo data:
   ```bash
   npm run seed
   ```
6. Start the backend and frontend together:
   ```bash
   npm run dev
   ```
7. Open **http://localhost:5173** in your browser. (API runs on http://localhost:5000, check http://localhost:5000/api/health.)

> You can also run them separately in two terminals: `cd backend && npm run dev` and `cd frontend && npm run dev`.

## 3. MongoDB setup

**A) MongoDB Atlas (cloud, free)**
1. Create an account at https://www.mongodb.com/atlas, then create a free **M0** cluster.
2. *Database Access* → add a user with a password. *Network Access* → **Add IP Address → Allow access from anywhere** (for the demo).
3. *Connect → Drivers* → copy the connection string and put it in `backend/.env`:
   `MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/ecommerce_platform`
4. Run `npm run seed`.

**B) Local MongoDB**
1. Install MongoDB Community Server and make sure the service is running.
2. The default `MONGO_URI=mongodb://127.0.0.1:27017/ecommerce_platform` already works. Run `npm run seed`.

**C) No MongoDB at all (temporary demo mode)**
Set `USE_MEMORY_DB=true` in `backend/.env`, then run `npm run dev` (skip `npm run seed`). The server starts an in-memory MongoDB (first start downloads a MongoDB binary, so internet is needed once) and auto-loads the demo data. Data is lost whenever you stop the server.

## 4. Demo credentials (local seeded data only)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@example.com` | `Admin123!` |
| Customer | `customer@example.com` | `Customer123!` |
| Other customers | `priya@example.com`, `rahul@example.com` | `Customer123!` |

These exist only in the database created by `npm run seed`. **Delete or change them before any real deployment.** Admin panel: log in as admin, then open the account menu → *Admin dashboard* (or go to `/admin`).

## 5. Optional MySQL reporting module

MongoDB stays the primary database. If enabled, every order is mirrored to MySQL tables (`orders`, `order_items`) and the admin dashboard shows SQL analytics (top products via `JOIN` + `GROUP BY`, revenue per payment method). If MySQL is off or unreachable the app runs normally.

1. Install MySQL 8 and start it.
2. In `backend/.env` set:
   ```
   MYSQL_ENABLED=true
   MYSQL_HOST=127.0.0.1
   MYSQL_PORT=3306
   MYSQL_USER=root
   MYSQL_PASSWORD=your_password
   MYSQL_DATABASE=ecommerce_reporting
   ```
3. Restart the backend. The database and tables are created automatically (the SQL is also in `database/mysql/schema.sql`).
4. Existing orders are copied automatically on first start, or run `npm run sync:mysql --prefix backend`. New orders and status changes sync automatically.
5. Open the admin dashboard, scroll to **MySQL reporting module**: the badge turns green ("Connected").

## 6. Features checklist

**Customer:** home page (hero, categories, trending, best sellers, offers, testimonials, newsletter) · search with live suggestions · filters (category, price, rating) · sorting · pagination · product details (specs, reviews, related) · wishlist · cart persisted in localStorage · checkout with validation · COD and demo payment · order-success page with order ID · order history, order tracking timeline and cancellation · profile, address book, change password · dark/light mode · skeleton loaders · toasts · responsive mobile menu · image fallback.

**Admin:** statistics, monthly revenue chart, order-status chart, sales by category · product CRUD with image upload and inline stock edit · category CRUD (protected if in use) · order list, details, status change, cancel (stock restored) · customer list and details · confirmation modals for destructive actions.

## 7. API reference

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | public |
| GET | `/api/auth/me` | logged in |
| PUT | `/api/auth/profile`, `/api/auth/password` | logged in |
| GET | `/api/products` (`search, category, minPrice, maxPrice, rating, sort, featured, page, limit`) | public |
| GET | `/api/products/:id`, `/api/products/:id/related` | public |
| POST | `/api/products/:id/reviews` | logged in |
| POST / PUT / DELETE | `/api/products`, `/api/products/:id` | admin |
| GET | `/api/categories` | public |
| POST / PUT / DELETE | `/api/categories`, `/api/categories/:id` | admin |
| POST | `/api/orders` | logged in |
| GET | `/api/orders` (own orders; admin sees all), `/api/orders/:id` | logged in / owner / admin |
| PUT | `/api/orders/:id/cancel` | order owner |
| PUT | `/api/orders/:id/status` | admin |
| GET | `/api/users`, `/api/users/:id` | admin |
| GET / POST / PUT | `/api/users/wishlist`, `/api/users/wishlist/:productId`, `/api/users/addresses` | logged in |
| GET | `/api/admin/dashboard` | admin |
| POST | `/api/newsletter` | public |

Security notes: passwords are hashed with bcrypt; JWT is sent as a `Bearer` token; admin routes are guarded by `protect` + `admin` middleware; order prices and totals are always recomputed on the server from the database (the client cannot change prices); stock is reserved atomically when an order is placed.

## 8. Project structure

```
ecommerce-platform/
├── backend/        controllers/ routes/ models/ middleware/ config/ utils/ seed/ uploads/ server.js
├── frontend/       src/ components/ pages/ pages/admin/ layouts/ context/ services/ hooks/ utils/ assets/
├── database/mysql/ schema.sql
├── README.md  VIVA.md  .gitignore  .env.example  package.json
```

## 9. Deployment

**Option 1: one server (simplest).** Build the frontend and let Express serve it.
```bash
npm run build                 # creates frontend/dist
# set NODE_ENV=production, MONGO_URI (Atlas), JWT_SECRET (long random) in the host's environment
npm start                     # Express serves the API and the React app on one port
```
Works on Render, Railway or any Node host: build command `npm run install-all && npm run build`, start command `npm start`.

**Option 2: separate hosts.** Backend on Render/Railway; frontend on Vercel/Netlify (build `npm run build`, output `dist`). Set on the backend `CLIENT_URL=https://your-frontend-domain`, and on the frontend `VITE_API_URL=https://your-backend/api` and `VITE_ASSET_URL=https://your-backend`. Add a rewrite of all paths to `/index.html` for React Router.

Before deploying: use a strong `JWT_SECRET`, do **not** run the seed on a production database, and change or remove the demo accounts. Note: free hosts often have ephemeral disks, so admin-uploaded images may be lost; use image URLs for products in that case.

## 10. Troubleshooting

* **"Could not connect to MongoDB"**: start MongoDB, fix `MONGO_URI`, or use Atlas / `USE_MEMORY_DB=true`.
* **Atlas connection times out**: add your IP under *Network Access*; check username/password (URL-encode special characters).
* **Blank product list**: run `npm run seed`.
* **Port in use**: change `PORT` in `backend/.env` (and the proxy target in `frontend/vite.config.js`).
* **Images missing**: demo photos load from Unsplash and need internet; a neutral placeholder is shown if a photo cannot load.
* **Re-seed from scratch**: `npm run seed` wipes and reloads demo data.
