import type { Response } from "express";

export function sendError(
  res: Response,
  status: number,
  message: string,
  details?: unknown
) {
  return res.status(status).json({ success: false, message, details });
}

export function sendSuccess<T>(res: Response, data: T, status = 200) {
  return res.status(status).json({ success: true, data });
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function effectivePrice(price: number, discountPrice?: number | null) {
  if (typeof discountPrice === "number" && discountPrice > 0 && discountPrice < price) {
    return discountPrice;
  }
  return price;
}

export function createOrderNumber() {
  return `PM-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 900 + 100)}`;
}
