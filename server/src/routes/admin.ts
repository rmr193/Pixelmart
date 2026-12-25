import { Router } from "express";
import { verifyAdmin, verifyToken } from "../middleware/auth.js";
import { mongoDb } from "../lib/mongo.js";
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { Review } from "../models/Review.js";
import { SellerApplication } from "../models/SellerApplication.js";
import { sendError, sendSuccess } from "../utils/http.js";
import { findUserById, publicUser, updateUserById } from "../utils/users.js";
import { refreshProductRating } from "../utils/stats.js";

const router = Router();
router.use(verifyToken, verifyAdmin);

router.get("/users", async (req, res) => {
  const page = Math.max(Number(req.query.page ?? 1), 1);
  const limit = Math.min(Math.max(Number(req.query.limit ?? 10), 1), 50);
  const search = String(req.query.search ?? "").trim();
  const filter: Record<string, unknown> = {};
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }
  const collection = mongoDb.collection("user");
  const [items, total] = await Promise.all([
    collection
      .find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray(),
    collection.countDocuments(filter),
  ]);
  return sendSuccess(res, {
    items: items.map((user) => publicUser(user as Record<string, unknown>)),
    total,
    page,
    limit,
    totalPages: Math.max(Math.ceil(total / limit), 1),
  });
});

router.get("/users/:id", async (req, res) => {
  const user = await findUserById(String(req.params.id));
  if (!user) return sendError(res, 404, "User not found.");
  return sendSuccess(res, publicUser(user as Record<string, unknown>));
});

router.patch("/users/:id/role", async (req, res) => {
  const role = String(req.body.role ?? "");
  if (!["admin", "seller", "buyer"].includes(role)) {
    return sendError(res, 400, "Role must be admin, seller, or buyer.");
  }
  const userId = String(req.params.id);
  const user = await findUserById(userId);
  if (!user) return sendError(res, 404, "User not found.");

  if (user.role === "admin" && role !== "admin") {
    const adminCount = await mongoDb
      .collection("user")
      .countDocuments({ role: "admin", status: { $ne: "blocked" } });
    if (adminCount <= 1) {
      return sendError(res, 400, "The last active admin cannot be demoted.");
    }
  }

  const updated = await updateUserById(userId, { role });
  return sendSuccess(res, publicUser(updated as Record<string, unknown>));
});

router.patch("/users/:id/status", async (req, res) => {
  const status = String(req.body.status ?? "");
  if (!["active", "blocked"].includes(status)) {
    return sendError(res, 400, "Status must be active or blocked.");
  }
  const userId = String(req.params.id);
  const user = await findUserById(userId);
  if (!user) return sendError(res, 404, "User not found.");
  if (user.role === "admin" && status === "blocked") {
    const adminCount = await mongoDb
      .collection("user")
      .countDocuments({ role: "admin", status: { $ne: "blocked" } });
    if (adminCount <= 1) {
      return sendError(res, 400, "The last active admin cannot be blocked.");
    }
  }
  const updated = await updateUserById(userId, { status });
  return sendSuccess(res, publicUser(updated as Record<string, unknown>));
});

router.get("/sellers", async (_req, res) => {
  const applications = await SellerApplication.find().sort({ createdAt: -1 });
  return sendSuccess(res, applications);
});

router.patch("/sellers/:id", async (req, res) => {
  const application = await SellerApplication.findById(req.params.id);
  if (!application) return sendError(res, 404, "Application not found.");
  const status = String(req.body.status ?? "");
  if (!["approved", "rejected"].includes(status)) {
    return sendError(res, 400, "Status must be approved or rejected.");
  }
  application.status = status as "approved" | "rejected";
  application.reviewNote = String(req.body.reviewNote ?? "");
  await application.save();
  if (status === "approved") {
    await updateUserById(application.userId, {
      role: "seller",
      storeName: application.storeName,
      storeDescription: application.storeDescription,
    });
  }
  return sendSuccess(res, application);
});

router.patch("/sellers/:id/verification", async (req, res) => {
  const application = await SellerApplication.findById(req.params.id);
  if (!application) return sendError(res, 404, "Application not found.");
  const status = String(req.body.status ?? "");
  if (!["approved", "rejected"].includes(status)) {
    return sendError(res, 400, "Verification must be approved or rejected.");
  }
  application.verificationStatus = status as "approved" | "rejected";
  await application.save();
  await updateUserById(application.userId, {
    sellerVerified: status === "approved",
  });
  return sendSuccess(res, application);
});

router.get("/products", async (req, res) => {
  const page = Math.max(Number(req.query.page ?? 1), 1);
  const limit = Math.min(Math.max(Number(req.query.limit ?? 10), 1), 50);
  const status = String(req.query.status ?? "");
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  const [items, total] = await Promise.all([
    Product.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);
  return sendSuccess(res, {
    items,
    total,
    page,
    limit,
    totalPages: Math.max(Math.ceil(total / limit), 1),
  });
});

router.patch("/products/:id", async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return sendError(res, 404, "Product not found.");
  const status = String(req.body.status ?? "");
  if (!["approved", "rejected", "archived", "pending"].includes(status)) {
    return sendError(res, 400, "Invalid product status.");
  }
  if (status === "rejected" && !req.body.rejectionReason) {
    return sendError(res, 400, "A rejection reason is required.");
  }
  product.status = status as typeof product.status;
  product.rejectionReason =
    status === "rejected" ? String(req.body.rejectionReason) : "";
  await product.save();
  return sendSuccess(res, product);
});

router.delete("/products/:id", async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return sendError(res, 404, "Product not found.");
  return sendSuccess(res, { deleted: true });
});

router.get("/orders", async (req, res) => {
  const page = Math.max(Number(req.query.page ?? 1), 1);
  const limit = Math.min(Math.max(Number(req.query.limit ?? 10), 1), 50);
  const search = String(req.query.search ?? "").trim();
  const status = String(req.query.status ?? "");
  const filter: Record<string, unknown> = {};
  if (status) filter.orderStatus = status;
  if (search) {
    filter.$or = [
      { orderNumber: { $regex: search, $options: "i" } },
      { buyerEmail: { $regex: search, $options: "i" } },
    ];
  }
  const [items, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Order.countDocuments(filter),
  ]);
  return sendSuccess(res, {
    items,
    total,
    page,
    limit,
    totalPages: Math.max(Math.ceil(total / limit), 1),
  });
});

router.get("/payments", async (req, res) => {
  const search = String(req.query.search ?? "").trim();
  const status = String(req.query.status ?? "");
  const filter: Record<string, unknown> = {};
  if (status) filter.paymentStatus = status;
  if (search) filter.transactionId = { $regex: search, $options: "i" };
  const payments = await Order.find(filter).sort({ createdAt: -1 }).limit(100);
  return sendSuccess(
    res,
    payments.map((order) => ({
      transactionId: order.transactionId,
      orderId: order.orderNumber,
      buyer: order.buyerEmail,
      gateway: order.paymentGateway,
      amount: order.total,
      paymentStatus: order.paymentStatus,
      validationDate: order.paidAt,
      validationDetails: order.validationDetails,
    }))
  );
});

router.get("/reviews", async (_req, res) => {
  const reviews = await Review.find().sort({ createdAt: -1 });
  return sendSuccess(res, reviews);
});

router.delete("/reviews/:id", async (req, res) => {
  if (!req.body?.reason) {
    return sendError(res, 400, "A moderation reason is required.");
  }
  const review = await Review.findById(req.params.id);
  if (!review) return sendError(res, 404, "Review not found.");
  review.removed = true;
  review.moderationReason = String(req.body.reason);
  await review.save();
  await refreshProductRating(review.productId);
  return sendSuccess(res, review);
});

export default router;
