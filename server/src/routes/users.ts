import { Router } from "express";
import { verifyToken } from "../middleware/auth.js";
import { Product } from "../models/Product.js";
import { sendError, sendSuccess } from "../utils/http.js";
import { findUserById, publicUser, updateUserById } from "../utils/users.js";

const router = Router();

router.get("/me", verifyToken, async (req, res) => {
  const user = await findUserById(req.user!.id);
  return sendSuccess(res, publicUser(user as Record<string, unknown>));
});

router.patch("/me", verifyToken, async (req, res) => {
  const allowed = ["name", "image", "phone", "bio"];
  const update: Record<string, unknown> = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) update[key] = req.body[key];
  }
  if (req.body.role || req.body.status || req.body.email) {
    return sendError(res, 403, "Role, status, and email cannot be changed here.");
  }
  const user = await updateUserById(req.user!.id, update);
  return sendSuccess(res, publicUser(user as Record<string, unknown>));
});

router.get("/wishlist", verifyToken, async (req, res) => {
  const user = await findUserById(req.user!.id);
  const ids = Array.isArray(user?.wishlist) ? user.wishlist : [];
  const products = await Product.find({
    _id: { $in: ids },
    status: "approved",
  });
  return sendSuccess(res, products);
});

router.post("/wishlist/:productId", verifyToken, async (req, res) => {
  const user = await findUserById(req.user!.id);
  const wishlist = new Set(
    Array.isArray(user?.wishlist) ? (user?.wishlist as string[]) : []
  );
  wishlist.add(String(req.params.productId));
  await updateUserById(req.user!.id, { wishlist: [...wishlist] });
  return sendSuccess(res, [...wishlist]);
});

router.delete("/wishlist/:productId", verifyToken, async (req, res) => {
  const user = await findUserById(req.user!.id);
  const wishlist = (
    Array.isArray(user?.wishlist) ? (user?.wishlist as string[]) : []
  ).filter((id) => id !== String(req.params.productId));
  await updateUserById(req.user!.id, { wishlist });
  return sendSuccess(res, wishlist);
});

router.get("/sellers/:id", async (req, res) => {
  const sellerId = String(req.params.id);
  const user = await findUserById(sellerId);
  if (!user || (user.role !== "seller" && user.role !== "admin")) {
    return sendError(res, 404, "Seller not found.");
  }
  const products = await Product.find({
    sellerId,
    status: "approved",
  }).sort({ createdAt: -1 });
  return sendSuccess(res, {
    seller: publicUser(user as Record<string, unknown>),
    products,
  });
});

export default router;
