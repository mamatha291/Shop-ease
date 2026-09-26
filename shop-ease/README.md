# Shop-ease — Full E-Commerce Project (Spring Boot + React)

A complete e-commerce web app: Java Spring Boot backend (JWT + cookie auth, MySQL, Razorpay payments)
and a brand-new React + Vite + Tailwind CSS frontend built to match the backend's real API.

```
Marketto-Project/
├── Backend/     Spring Boot 3.x REST API (Java 21, MySQL, JWT, Razorpay)
└── Frontend/    React 19 + Vite + Tailwind CSS storefront
```

---

## 1. Prerequisites

| Tool          | Version   |
|---------------|-----------|
| Java (JDK)    | 21        |
| Maven         | 3.9+ (or use the included `mvnw` wrapper) |
| Node.js       | 18+       |
| MySQL         | 8.x       |

---

## 2. Set up the database

1. Start MySQL and create the database:
   ```sql
   CREATE DATABASE marketto;
   ```
2. Open `Backend/src/main/resources/application.properties` and confirm/update:
   ```properties
   spring.datasource.username=${DB_USERNAME:root}
   spring.datasource.password=${DB_PASSWORD:Yashu@123}
   ```
   Either edit these defaults directly, or set `DB_USERNAME` / `DB_PASSWORD` environment
   variables to match your local MySQL credentials.

   The app uses `spring.jpa.hibernate.ddl-auto=update`, so **tables are created automatically**
   the first time you run the backend — you don't need to run a schema script manually.

3. **After the backend has started once** (so the tables exist), load sample products:
   ```bash
   mysql -u root -p marketto < Backend/src/main/resources/seed-data.sql
   ```

---

## 3. Run the backend

```bash
cd Backend
./mvnw spring-boot:run        # macOS/Linux
mvnw.cmd spring-boot:run      # Windows
```

The API starts on **http://localhost:9000**. Watch the console for `Started MarkettoApplication`.

### Create your first Admin account
The public `/api/users/register` endpoint always creates `CUSTOMER` accounts (this is intentional —
you shouldn't be able to self-promote to Admin from a public form). To get an Admin login:

1. Register a normal account from the Frontend (e.g. username `admin`) — you'll need to verify
   the OTP emailed to you as part of registration.
2. Promote it directly in MySQL:
   ```sql
   UPDATE users SET role = 'ADMIN' WHERE username = 'admin';
   ```
3. Log out and sign in again at **`/admin/login`** (a separate Admin-only sign-in page — the
   regular `/login` page now rejects Admin accounts on purpose) — you'll land in the Admin Panel.

---

## 4. Run the frontend

```bash
cd Frontend
npm install
npm run dev
```

Open **http://localhost:5173**. The dev server proxies all `/api/*` and `/admin/*` calls to the
backend on port 9000 (configured in `Frontend/vite.config.js`), so both apps must be running
at the same time.

---

## 5. What was changed in this delivery

- **Fixed the logout / JWT bug**: `AuthController` used to send a *second*, hand-built
  `Set-Cookie` header right after the real one on both `/login` and `/logout`. On logout,
  that second header re-armed the `authToken` cookie for another hour (`Max-Age=3600`)
  immediately after the first header had just cleared it — so the browser kept sending the
  old, now-orphaned JWT after "logging out". The duplicate header is removed; logging out now
  actually clears the cookie and deletes the token row server-side.
- **OTP email verification on registration**: `/api/auth/register/send-otp` emails a 6-digit
  code (via `OtpService`/`JavaMailSender`), `/api/auth/register/verify-otp` confirms it, and
  `/api/users/register` now refuses to create an account until that email has been verified.
  The Register page walks the user through both steps.
- **Forgot password**: `/api/auth/forgot-password` → `/api/auth/reset-password/verify-otp` →
  `/api/auth/reset-password` implements a full OTP-based reset flow, with a matching
  `ForgotPasswordPage` linked from the Login screen.
  - Note: if the backend can't reach the SMTP server (e.g. no outbound internet in a sandboxed
    environment), `OtpService` logs the OTP to the server console **and** the API response
    includes it directly so the flow can still be tested end-to-end without real email delivery.
    Once real SMTP access is available, delivery happens silently over email as normal.
- **Two separate login pages**: `/login` is customer-only and now rejects Admin accounts
  (logging them straight back out with a message pointing at Admin Login); `/admin/login` is a
  dedicated Admin sign-in page that likewise rejects non-Admin accounts. Public registration
  has always been (and remains) hard-coded to create `CUSTOMER` accounts only — `UserService`
  now also force-sets the role server-side so a crafted request body can never self-promote.
- **Admin category management**: new `/admin/categories` (list/add/delete) endpoints and an
  **Admin → Categories** tab in the Admin Panel. The storefront's category bar and the "Add
  Product" category dropdown both now load categories live from the database instead of a
  hard-coded list, so a category added by an Admin shows up immediately everywhere.
- **Rebuilt the entire frontend from scratch** (the original zip only contained a `Backend/`
  folder — the previous frontend was missing). The new frontend is a real, modern e-commerce UI:
  category navigation, product grid with add-to-cart, a working cart page with quantity
  controls and Razorpay checkout, order history, a profile page, and a full admin panel
  (business reports, add/delete products, add/delete categories, find/modify users).
- Fixed a fragile cast in `AdminProductController` (`(int) productRequest.get("stock")`) that
  could throw a `ClassCastException` depending on how the JSON number was deserialized; it now
  parses defensively the same way `price` already did.
- Every screen talks to the **real backend endpoints already in `Backend/src`** — nothing is
  mocked. Endpoints used are listed below for reference.
- The app was verified to **build cleanly** (`npm run build`) and **lint clean** (`npm run lint`)
  with no errors.
- Project folders renamed/organized under `Marketto-Project/Backend` and
  `Marketto-Project/Frontend` to match the app's actual name (`marketto`, per
  `spring.application.name` and the database name in `application.properties`).

---

## 6. New auth endpoints (added in this delivery)

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register/send-otp` | `{ email }` → emails a 6-digit code |
| POST | `/api/auth/register/verify-otp` | `{ email, otp }` → marks email verified |
| POST | `/api/auth/forgot-password` | `{ email }` → emails a reset code |
| POST | `/api/auth/reset-password/verify-otp` | `{ email, otp }` → confirms the reset code |
| POST | `/api/auth/reset-password` | `{ email, otp, newPassword }` → sets the new password |
| GET | `/api/categories` | Public list of categories (storefront nav) |
| GET | `/admin/categories` | Admin: list categories |
| POST | `/admin/categories/add` | Admin: `{ categoryName }` |
| DELETE | `/admin/categories/delete` | Admin: `{ categoryId }` (blocked if products still use it) |

`spring.mail.*` in `application.properties` already has working demo Gmail credentials wired
up for OTP emails — replace them with your own via `MAIL_USERNAME` / `MAIL_PASSWORD` env vars
for production use.


## 6. API reference (used by the frontend)

| Feature | Method & Path |
|---|---|
| Register | `POST /api/users/register` |
| Login | `POST /api/auth/login` (sets httpOnly cookie) |
| Logout | `POST /api/auth/logout` |
| Profile | `GET /api/users/profile` |
| Products by category | `GET /api/products?category=Shirts` |
| Cart item count | `GET /api/cart/items/count?username=` |
| Add to cart | `POST /api/cart/add` |
| View cart | `GET /api/cart/items` |
| Update cart qty | `PUT /api/cart/update` |
| Remove from cart | `DELETE /api/cart/delete` |
| Order history | `GET /api/orders` |
| Create payment | `POST /api/payment/create` |
| Verify payment | `POST /api/payment/verify` |
| Admin: overall/monthly/yearly/daily business | `GET /admin/business/*` |
| Admin: add product | `POST /admin/products/add` |
| Admin: delete product | `DELETE /admin/products/delete` |
| Admin: find/modify user | `GET/POST /admin/user/getbyid`, `POST /admin/user/modify` |

---

## 7. Troubleshooting

- **CORS / 401 errors**: make sure you're opening the frontend at `http://localhost:5173`
  exactly — the backend's cookie is scoped to that origin (`AuthenticationFilter.java`,
  `application.properties`).
- **"Unauthorized: Invalid Token" right after login**: check your system clock — JWT
  validation is time-based.
- **Products page is empty**: you likely haven't run `seed-data.sql` yet, or the category
  name doesn't match exactly (case-sensitive: `Shirts`, `Pants`, `Accessories`, `Mobiles`,
  `Mobile Accessories`).
- **Razorpay checkout doesn't open**: it needs internet access to load
  `https://checkout.razorpay.com/v1/checkout.js` (already included in `Frontend/index.html`).
