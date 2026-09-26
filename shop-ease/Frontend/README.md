# Marketto — Frontend

A React + Vite + Tailwind CSS e-commerce storefront for the Marketto Spring Boot backend.

## Modules
- Login / Register
- Product browsing by category (Shirts, Pants, Accessories, Mobiles, Mobile Accessories)
- Cart (add / update quantity / remove)
- Razorpay checkout (test mode)
- Order history
- Profile page
- Admin panel: business reports (daily/monthly/yearly/overall), add/delete products, find/modify users

## Run locally
```bash
npm install
npm run dev
```
App runs at http://localhost:5173 and proxies `/api/*` and `/admin/*` to the backend at http://localhost:9000 (see `vite.config.js`).

## Build for production
```bash
npm run build
npm run preview
```
