import { Router } from "express";
import { env } from "../config/env.js";
import { stripe } from "../lib/stripe.js";
import { verifyToken } from "../middleware/auth.js";
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import {
  createOrderNumber,
  effectivePrice,
  sendError,
  sendSuccess,
} from "../utils/http.js";

const router = Router();

router.post("/checkout", verifyToken, async (req, res) => {
  const productIds: string[] = Array.isArray(req.body.productIds)
    ? req.body.productIds
    : [];
  if (!productIds.length) {
    return sendError(res, 400, "Select at least one product to checkout.");
  }

  const products = await Product.find({
    _id: { $in: productIds },
    status: "approved",
  });
  if (products.length !== productIds.length) {
    return sendError(res, 400, "One or more products are unavailable.");
  }

  const alreadyOwned = await Order.find({
    buyerId: req.user!.id,
    paymentStatus: "paid",
    "items.productId": { $in: productIds },
  });
  if (alreadyOwned.length) {
    return sendError(res, 409, "You already own one or more of these products.");
  }

  const items = products.map((product) => {
    const price = effectivePrice(product.price, product.discountPrice);
    return {
      productId: String(product._id),
      name: product.name,
      thumbnail: product.thumbnail,
      sellerId: product.sellerId,
      sellerName: product.sellerName,
      price,
      quantity: 1,
      commission: Number((price * 0.1).toFixed(2)),
      netEarnings: Number((price * 0.9).toFixed(2)),
    };
  });

  const subtotal = products.reduce((sum, product) => sum + product.price, 0);
  const total = items.reduce((sum, item) => sum + item.price, 0);
  const discount = Number((subtotal - total).toFixed(2));

  const order = await Order.create({
    orderNumber: createOrderNumber(),
    buyerId: req.user!.id,
    buyerEmail: req.user!.email,
    buyerName: req.user!.name,
    items,
    subtotal,
    discount,
    total,
    paymentStatus: "pending",
    orderStatus: "pending",
  });

  if (!stripe) {
    return sendSuccess(res, {
      order,
      checkoutUrl: `${env.clientUrl}/payment/sandbox?order=${order._id}`,
      summary: { subtotal, discount, total },
      mode: "sandbox",
    });
  }

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: req.user!.email,
    success_url: `${env.clientUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${env.clientUrl}/payment/cancelled?order=${order._id}`,
    metadata: { orderId: String(order._id) },
    line_items: items.map((item) => ({
      quantity: 1,
      price_data: {
        currency: "usd",
        unit_amount: Math.round(item.price * 100),
        product_data: {
          name: item.name,
          images: item.thumbnail.startsWith("http") ? [item.thumbnail] : [],
        },
      },
    })),
  });

  order.stripeSessionId = session.id;
  await order.save();

  return sendSuccess(res, {
    order,
    checkoutUrl: session.url,
    summary: { subtotal, discount, total },
  });
});

router.get("/mine", verifyToken, async (req, res) => {
  const orders = await Order.find({ buyerId: req.user!.id }).sort({
    createdAt: -1,
  });
  return sendSuccess(res, orders);
});

router.get("/seller/sales", verifyToken, async (req, res) => {
  if (req.user!.role !== "seller" && req.user!.role !== "admin") {
    return sendError(res, 403, "Seller access is required.");
  }
  const orders = await Order.find({
    paymentStatus: "paid",
    "items.sellerId": req.user!.id,
  }).sort({ createdAt: -1 });

  const sales = orders.flatMap((order) =>
    order.items
      .filter((item) => item.sellerId === req.user!.id)
      .map((item) => ({
        orderId: order.orderNumber,
        product: item.name,
        purchaseDate: order.paidAt ?? order.createdAt,
        quantity: item.quantity,
        grossSale: item.price,
        commission: item.commission,
        netEarnings: item.netEarnings,
      }))
  );

  return sendSuccess(res, sales);
});

router.get("/:id", verifyToken, async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return sendError(res, 404, "Order not found.");
  const ownsOrder = order.buyerId === req.user!.id;
  const sellerOwnsItem = order.items.some(
    (item) => item.sellerId === req.user!.id
  );
  if (!ownsOrder && !sellerOwnsItem && req.user!.role !== "admin") {
    return sendError(res, 403, "You cannot view this order.");
  }
  return sendSuccess(res, order);
});

export default router;
