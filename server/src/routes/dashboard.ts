import { Router } from "express";
import {
  verifyAdmin,
  verifySeller,
  verifyToken,
} from "../middleware/auth.js";
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { Review } from "../models/Review.js";
import { mongoDb } from "../lib/mongo.js";
import { sendSuccess } from "../utils/http.js";

const router = Router();

router.get("/buyer", verifyToken, async (req, res) => {
  const buyerId = req.user!.id;
  const [orderStats] = await Order.aggregate([
    { $match: { buyerId, paymentStatus: "paid" } },
    {
      $group: {
        _id: "$buyerId",
        totalPurchases: { $sum: 1 },
        totalSpent: { $sum: "$total" },
        downloadable: { $sum: { $size: "$items" } },
      },
    },
  ]);

  const totalReviews = await Review.countDocuments({
    buyerId,
    removed: false,
  });
  const recentPurchases = await Order.find({ buyerId })
    .sort({ createdAt: -1 })
    .limit(5);
  const downloads = await Order.find({ buyerId, paymentStatus: "paid" })
    .sort({ paidAt: -1 })
    .limit(5);

  return sendSuccess(res, {
    totalPurchases: orderStats?.totalPurchases ?? 0,
    totalSpent: orderStats?.totalSpent ?? 0,
    downloadable: orderStats?.downloadable ?? 0,
    totalReviews,
    recentPurchases,
    recentDownloads: downloads.flatMap((order) => order.items).slice(0, 5),
  });
});

router.get("/seller", verifyToken, verifySeller, async (req, res) => {
  const sellerId = req.user!.id;
  const [productStats] = await Product.aggregate([
    { $match: { sellerId } },
    {
      $group: {
        _id: "$sellerId",
        totalProducts: { $sum: 1 },
        approved: {
          $sum: { $cond: [{ $eq: ["$status", "approved"] }, 1, 0] },
        },
        pending: {
          $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] },
        },
        rejected: {
          $sum: { $cond: [{ $eq: ["$status", "rejected"] }, 1, 0] },
        },
        averageRating: { $avg: "$rating" },
      },
    },
  ]);

  const [salesStats] = await Order.aggregate([
    { $match: { paymentStatus: "paid", "items.sellerId": sellerId } },
    { $unwind: "$items" },
    { $match: { "items.sellerId": sellerId } },
    {
      $group: {
        _id: "$items.sellerId",
        totalSales: { $sum: "$items.quantity" },
        gross: { $sum: "$items.price" },
        commission: { $sum: "$items.commission" },
        net: { $sum: "$items.netEarnings" },
      },
    },
  ]);

  const monthly = await Order.aggregate([
    { $match: { paymentStatus: "paid", "items.sellerId": sellerId } },
    { $unwind: "$items" },
    { $match: { "items.sellerId": sellerId } },
    {
      $group: {
        _id: {
          year: { $year: "$paidAt" },
          month: { $month: "$paidAt" },
        },
        sales: { $sum: "$items.quantity" },
        earnings: { $sum: "$items.netEarnings" },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
  ]);

  const bestSellers = await Product.find({ sellerId })
    .sort({ totalSales: -1 })
    .limit(5);

  return sendSuccess(res, {
    totalProducts: productStats?.totalProducts ?? 0,
    approved: productStats?.approved ?? 0,
    pending: productStats?.pending ?? 0,
    rejected: productStats?.rejected ?? 0,
    averageRating: Number((productStats?.averageRating ?? 0).toFixed(2)),
    totalSales: salesStats?.totalSales ?? 0,
    estimatedEarnings: salesStats?.net ?? 0,
    grossSales: salesStats?.gross ?? 0,
    commission: salesStats?.commission ?? 0,
    monthly,
    bestSellers,
  });
});

router.get("/admin", verifyToken, verifyAdmin, async (_req, res) => {
  const users = mongoDb.collection("user");
  const [
    totalUsers,
    totalSellers,
    totalBuyers,
    totalProducts,
    pendingApprovals,
    totalOrders,
    revenue,
  ] = await Promise.all([
    users.countDocuments(),
    users.countDocuments({ role: "seller" }),
    users.countDocuments({ role: "buyer" }),
    Product.countDocuments(),
    Product.countDocuments({ status: "pending" }),
    Order.countDocuments(),
    Order.aggregate([
      { $match: { paymentStatus: "paid" } },
      { $group: { _id: null, gross: { $sum: "$total" } } },
    ]),
  ]);

  const monthly = await Order.aggregate([
    { $match: { paymentStatus: "paid" } },
    {
      $group: {
        _id: { year: { $year: "$paidAt" }, month: { $month: "$paidAt" } },
        sales: { $sum: 1 },
        revenue: { $sum: "$total" },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
  ]);

  const registrations = await users
    .aggregate([
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ])
    .toArray();

  const categories = await Product.aggregate([
    { $group: { _id: "$category", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  return sendSuccess(res, {
    totalUsers,
    totalSellers,
    totalBuyers,
    totalProducts,
    pendingApprovals,
    totalOrders,
    grossRevenue: revenue[0]?.gross ?? 0,
    monthly,
    registrations,
    categories,
  });
});

export default router;
