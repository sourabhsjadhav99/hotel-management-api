# Hotel Booking Admin Portal – API (Backend)

Node.js + Express API for the Hotel Booking Admin Portal.  
Uses **SQLite (better-sqlite3)**, **JWT auth in HttpOnly cookies**, **bcrypt** for hashing, and a simple **MVC** structure.

---

## Tech Stack

- **Runtime**: Node.js (ES modules)
- **Framework**: Express 4
- **DB**: SQLite via `better-sqlite3`
- **Auth**: JWT (`jsonwebtoken`) + bcrypt password hashing
- **Cookies**: `cookie-parser`, HttpOnly JWT cookie
- **Patterns**: MVC (controllers + models), middleware for auth
- **Testing**: Jest + supertest, separate test database

---

## Project Structure

- `server.js` – Express app bootstrap, CORS + JSON + cookies, routes mount
- `config/database.js` – SQLite connection + `getDb()` / `setDbForTests()`
- `database/migrate.js` – Creates tables, triggers, and default users
- `models/`
  - `User.js` – User queries, `createUser`, `createAdmin`, `verifyPassword`
  - `Hotel.js` – Hotel CRUD
- `controllers/`
  - `AuthController.js` – `login`, `logout`, `signup`, `getAuthStatus`
  - `HotelController.js` – `getAll`, `getById`, `create`, `update`, `delete`
- `middleware/authMiddleware.js`
  - `requireAuth` – validates JWT (cookie first, then header)
  - `requireAdmin` – ensures `role === 'admin'`
- `routes/`
  - `authRoutes.js` – `/api/auth/login|logout|signup|status`
  - `hotelRoutes.js` – `/api/hotels` (protected; admin-only for write)
- `utils/`
  - `jwt.js` – `generateToken`, `verifyToken`
  - `password.js` – `hashPassword`, `comparePassword`
- `__tests__/` – Jest tests for models, controllers, middleware, utils

---

## Installation & Setup

From `C:\Users\sourabh.shivaji\Desktop\assignment\API`:

```bash
npm install
```

Create the SQLite database and default data:

```bash
npm run migrate
```

Start the API (with nodemon):

```bash
npm run dev
```

The API will run at **`http://localhost:3001`** with base path **`/api`**.

---

## Database & Default Users

- Database file: `API/data/hotel_booking.db`
- Tables:
  - `users` – `id, username, password (hashed), role, created_at, updated_at`
  - `hotels` – `id, name, address, created_at, updated_at`
- Triggers: `update_users_timestamp`, `update_hotels_timestamp` update `updated_at` automatically.

On every `npm run migrate`, the script **upserts** two default users:

- **Admin**
  - Username: `admin`
  - Password: `admin@123`
  - Role: `admin`
- **User**
  - Username: `user`
  - Password: `user@123`
  - Role: `user`

If you delete `API/data/hotel_booking.db` (and `-wal/-shm`), just run `npm run migrate` again to recreate schema and these defaults.

---

## Authentication & Authorization

### Flow

- **Login** – `POST /api/auth/login`
  - Body: `{ "username": "admin", "password": "admin@123" }`
  - On success:
    - Signs a JWT with `userId, username, role`
    - Sets an **HttpOnly cookie** `token`
    - Returns `{ success, message, user }` (no token in body)

- **Signup** – `POST /api/auth/signup`
  - Body: `{ "username": string, "password": string, "role": "admin" | "user" }`
  - Only validates role value; no extra checks (this is an assignment demo).
  - On success: creates user, sets cookie `token`, returns `{ success, user }`.

- **Logout** – `POST /api/auth/logout`
  - Clears the `token` cookie with `res.clearCookie` and returns JSON.

- **Auth Status** – `GET /api/auth/status`
  - Requires valid JWT; returns `{ authenticated: true, user }`.

### Middleware

- `requireAuth`:
  - Looks for a JWT in **`req.cookies.token`**, then `Authorization: Bearer <token>` (for tests/tools).
  - Verifies token; attaches `req.user` or returns `401`.

- `requireAdmin`:
  - Checks `req.user.role === 'admin'`.
  - Returns `403` for non-admins.

### Hotel Routes

- `GET /api/hotels` – any authenticated user
- `GET /api/hotels/:id` – any authenticated user
- `POST /api/hotels` – **admin only**
- `PUT /api/hotels/:id` – **admin only**
- `DELETE /api/hotels/:id` – **admin only**

---

## Running Tests

Use Jest (already configured in `package.json`):

```bash
# from API folder
npm test          # run once, in-band
npm run test:watch
npm run test:coverage
```

Tests use a separate SQLite DB in `API/test_data/test_hotel_booking.db` so they never touch your real data.

---

## Common Tasks

- **Reset all API data and reinsert defaults**
  1. Stop the API server.
  2. Delete `API/data/hotel_booking.db` (and `hotel_booking.db-wal`, `hotel_booking.db-shm` if present).
  3. Run `npm run migrate`.
  4. Start server again with `npm run dev`.

- **Change default passwords**
  - Edit `API/database/migrate.js` where the `admin@123` / `user@123` strings are used, then rerun `npm run migrate` on a fresh DB.


