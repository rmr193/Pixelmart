import type { NextFunction, Request, Response } from "express";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { env } from "../config/env.js";
import { sendError } from "../utils/http.js";
import { findUserById } from "../utils/users.js";

export type UserRole = "admin" | "seller" | "buyer";

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  image?: string | null;
  role: UserRole;
  status: "active" | "blocked";
  phone?: string;
  bio?: string;
  wishlist?: string[];
  storeName?: string;
  storeDescription?: string;
  sellerVerified?: boolean;
};

const JWKS = createRemoteJWKSet(
  new URL(`${env.serverUrl}/api/auth/jwks`)
);

async function loadUser(userId: string): Promise<AuthUser | null> {
  const user = await findUserById(userId);
  if (!user) return null;
  return mapUser(user as Record<string, unknown>);
}

function mapUser(user: Record<string, unknown>): AuthUser {
  return {
    id: String(user.id ?? user._id),
    email: String(user.email ?? ""),
    name: String(user.name ?? ""),
    image: (user.image as string | null) ?? null,
    role: (user.role as UserRole) ?? "buyer",
    status: (user.status as "active" | "blocked") ?? "active",
    phone: String(user.phone ?? ""),
    bio: String(user.bio ?? ""),
    wishlist: Array.isArray(user.wishlist) ? (user.wishlist as string[]) : [],
    storeName: String(user.storeName ?? ""),
    storeDescription: String(user.storeDescription ?? ""),
    sellerVerified: Boolean(user.sellerVerified),
  };
}

export async function verifyToken(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      return sendError(res, 401, "Authentication token is missing.");
    }

    const token = header.slice(7);
    const { payload } = await jwtVerify(token, JWKS, {
      issuer: env.betterAuthUrl,
      audience: env.betterAuthUrl,
    });

    const userId = String(payload.sub ?? payload.id ?? "");
    if (!userId) {
      return sendError(res, 401, "Invalid authentication token.");
    }

    const user = await loadUser(userId);
    if (!user) {
      return sendError(res, 401, "Authenticated user was not found.");
    }
    if (user.status === "blocked") {
      return sendError(res, 403, "This account has been blocked.");
    }

    req.user = user;
    next();
  } catch (error) {
    const message =
      error instanceof Error && error.name === "JWTExpired"
        ? "Authentication token has expired."
        : "Invalid or expired authentication token.";
    return sendError(res, 401, message);
  }
}

export function verifyAdmin(req: Request, res: Response, next: NextFunction) {
  if (req.user?.role !== "admin") {
    return sendError(res, 403, "Admin access is required.");
  }
  next();
}

export function verifySeller(req: Request, res: Response, next: NextFunction) {
  if (req.user?.role !== "seller" && req.user?.role !== "admin") {
    return sendError(res, 403, "Seller access is required.");
  }
  next();
}

export function verifyBuyer(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return sendError(res, 401, "Authentication is required.");
  }
  next();
}

export async function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) return next();
    const token = header.slice(7);
    const { payload } = await jwtVerify(token, JWKS, {
      issuer: env.betterAuthUrl,
      audience: env.betterAuthUrl,
    });
    const userId = String(payload.sub ?? payload.id ?? "");
    const user = userId ? await loadUser(userId) : null;
    if (user && user.status !== "blocked") req.user = user;
  } catch {
    // Public routes stay available when a token is absent or invalid.
  }
  next();
}
