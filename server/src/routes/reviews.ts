import { Router } from "express";
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { Review } from "../models/Review.js";
import { verifyToken } from "../middleware/auth.js";
import { sendError, sendSuccess } from "../utils/http.js";
import { refreshProductRating } from "../utils/stats.js";

const router = Router();

router.get("/featured", async (_req, res) => {
  const reviews = await Review.find({ removed: false })
    .sort({ createdAt: -1 })
    .limit(6)
    .lean();
  return sendSuccess(res, reviews);
});

router.get("/mine", verifyToken, async (req, res) => {
  const reviews = await Review.find({
    buyerId: req.user!.id,
    removed: false,
  }).sort({ createdAt: -1 });
  return sendSuccess(res, reviews);
});

router.get("/seller", verifyToken, async (req, res) => {
  if (req.user!.role !== "seller" && req.user!.role !== "admin") {
    return sendError(res, 403, "Seller access is required.");
  }
  const filter: Record<string, unknown> = {
    sellerId: req.user!.id,
    removed: false,
  };
  if (req.query.productId) filter.productId = String(req.query.productId);
  if (req.query.rating) filter.rating = Number(req.query.rating);
  const reviews = await Review.find(filter).sort({ createdAt: -1 });
  return sendSuccess(res, reviews);
});

router.post("/", verifyToken, async (req, res) => {
  const { productId, rating, comment } = req.body ?? {};
  if (!productId || !rating || !comment) {
    return sendError(res, 400, "Product, rating, and comment are required.");
  }
  if (req.user!.role === "seller") {
    const product = await Product.findById(productId);
    if (product?.sellerId === req.user!.id) {
      return sendError(res, 403, "Sellers cannot review their own products.");
    }
  }

  const purchased = await Order.findOne({
    buyerId: req.user!.id,
    paymentStatus: "paid",
    "items.productId": String(productId),
  });
  if (!purchased) {
    return sendError(res, 403, "Only verified purchasers can review this product.");
  }

  const product = await Product.findById(productId);
  if (!product) return sendError(res, 404, "Product not found.");

  try {
    const review = await Review.create({
      productId: String(product._id),
      productName: product.name,
      sellerId: product.sellerId,
      buyerId: req.user!.id,
      buyerName: req.user!.name,
      buyerImage: req.user!.image ?? "",
      rating: Number(rating),
      comment,
    });
    await refreshProductRating(String(product._id));
    return sendSuccess(res, review, 201);
  } catch {
    return sendError(res, 409, "You have already reviewed this product.");
  }
});

router.patch("/:id", verifyToken, async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review || review.removed) return sendError(res, 404, "Review not found.");
  if (review.buyerId !== req.user!.id) {
    return sendError(res, 403, "You can only update your own reviews.");
  }
  review.rating = Number(req.body.rating ?? review.rating);
  review.comment = req.body.comment ?? review.comment;
  await review.save();
  await refreshProductRating(review.productId);
  return sendSuccess(res, review);
});

router.delete("/:id", verifyToken, async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) return sendError(res, 404, "Review not found.");
  if (review.buyerId !== req.user!.id && req.user!.role !== "admin") {
    return sendError(res, 403, "You can only delete your own reviews.");
  }
  await review.deleteOne();
  await refreshProductRating(review.productId);
  return sendSuccess(res, { deleted: true });
});

export default router;
