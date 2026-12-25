# PixelMart Client

PixelMart is a multi-vendor digital marketplace where independent creators publish downloadable products and customers discover, purchase, and download those assets.

## Live URL

Add the deployed client URL here after hosting.

## Key Features

- Public marketplace with search, filters, sorting, and pagination
- Better Auth email/password login, registration, and optional Google login
- Role-based buyer, seller, and admin dashboards
- Cart, checkout, Stripe payment verification, and private downloads
- Product reviews, wishlist, comparison, and AI product recommendations
- Framer Motion section reveals and card hover states

## Environment Variables

```bash
NEXT_PUBLIC_APP_URL=http://localhost:3001
NEXT_PUBLIC_API_URL=http://localhost:5050
```

## NPM Packages

- next, react, react-dom
- better-auth
- motion
- lucide-react
- recharts
- sonner
- sweetalert2
- tailwindcss

## Getting Started

```bash
npm install
npm run dev
```

The client expects the PixelMart Express server to be running and rewrites `/api/auth/*` to that server.
