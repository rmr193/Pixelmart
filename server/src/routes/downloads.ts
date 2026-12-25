import fs from "node:fs";
import path from "node:path";
import { Router } from "express";
import { verifyToken } from "../middleware/auth.js";
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { sendError, sendSuccess } from "../utils/http.js";

const router = Router();

router.get("/", verifyToken, async (req, res) => {
  const orders = await Order.find({
    buyerId: req.user!.id,
    paymentStatus: "paid",
  }).sort({ paidAt: -1 });

  const downloads = orders.flatMap((order) =>
    order.items.map((item) => ({
      orderId: order.orderNumber,
      productId: item.productId,
      name: item.name,
      thumbnail: item.thumbnail,
      purchasedAt: order.paidAt ?? order.createdAt,
    }))
  );

  return sendSuccess(res, downloads);
});

router.get("/:productId", verifyToken, async (req, res) => {
  const productId = String(req.params.productId);
  const owned = await Order.findOne({
    buyerId: req.user!.id,
    paymentStatus: "paid",
    "items.productId": productId,
  });
  if (!owned) {
    return sendError(res, 403, "Purchase this product before downloading.");
  }

  const product = await Product.findById(productId);
  if (!product) return sendError(res, 404, "Product not found.");

  const filePath = path.resolve("uploads/private", product.fileKey);
  if (!fs.existsSync(filePath)) {
    return sendError(res, 404, "The product file is not available.");
  }

  return res.download(filePath, `${product.slug}${path.extname(product.fileKey)}`);
});

export default router;
