# PixelMart

PixelMart is a multi-vendor marketplace for downloadable digital products. The Next.js client lives in `client/` and the Express API lives in `server/`.

## Live URL

Add the deployed client URL here after hosting.

## Getting Started

```bash
cd server
copy .env.example .env
npm install
npm run seed
npm run dev
```

```bash
cd client
copy .env.example .env.local
npm install
npm run dev
```

The client expects the API at `http://localhost:5050` and the app at `http://localhost:3001` when those ports are free.

## Demo Accounts

- Admin: `admin@pixelmart.studio` / `Admin123`
- Seller: `mira@pixelmart.studio` / `Seller123`
- Buyer: `buyer@pixelmart.studio` / `Buyer123`
