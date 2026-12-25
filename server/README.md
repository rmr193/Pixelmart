# PixelMart Server

Express API for the PixelMart digital marketplace. It handles authentication, catalog queries, seller workflows, payments, downloads, dashboards, and AI recommendations.

## Live URL

Add the deployed server URL here after hosting.

## Authentication

PixelMart uses Better Auth with the MongoDB adapter. The Next.js client talks to `/api/auth/*`, which is rewritten to this server.

Protected Express routes expect a Better Auth JWT:

1. The client signs in and stores a Better Auth session cookie.
2. The client requests a JWT from `/api/auth/token`.
3. API calls send `Authorization: Bearer <token>`.
4. `verifyToken` validates the JWT against `/api/auth/jwks`.
5. The middleware loads the user from MongoDB and checks role, block status, and resource ownership.

Roles are never accepted from the client. New accounts always receive the buyer role.

## Environment Variables

See `.env.example` for MongoDB, Better Auth, Stripe, Google, and OpenAI keys.

## NPM Packages

- express, cors, helmet, dotenv
- better-auth, @better-auth/mongo-adapter, mongodb, mongoose
- jose, stripe, openai, multer

## Getting Started

```bash
npm install
npm run seed
npm run dev
```

Demo accounts after seeding:

- Admin: `admin@pixelmart.studio` / `Admin123`
- Seller: `mira@pixelmart.studio` / `Seller123`
- Buyer: `buyer@pixelmart.studio` / `Buyer123`
