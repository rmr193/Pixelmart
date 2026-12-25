import { Router } from "express";
import { stripe } from "../lib/stripe.js";
import { verifyToken } from "../middleware/auth.js";
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { sendError, sendSuccess } from "../utils/http.js";

const router = Router();

async function markOrderPaid(orderId: string, sessionId: string, details: unknown) {
  const order = await Order.findById(orderId);
  if (!order) return null;
  if (order.paymentStatus === "paid") return order;

  order.paymentStatus = "paid";
  order.orderStatus = "completed";
  order.transactionId = sessionId;
  order.paidAt = new Date();
  order.validationDetails = details as Record<string, unknown>;
  await order.save();

  await Promise.all(
    order.items.map((item) =>
      Product.findByIdAndUpdate(item.productId, { $inc: { totalSales: 1 } })
    )
  );

  return order;
}

router.post("/verify", verifyToken, async (req, res) => {
  const sessionId = String(req.body.sessionId ?? "");
  if (!sessionId) return sendError(res, 400, "A Stripe session id is required.");
  if (!stripe) return sendError(res, 503, "Stripe is not configured.");

  const session = await stripe.checkout.sessions.retrieve(sessionId);
  const orderId = session.metadata?.orderId;
  if (!orderId) return sendError(res, 400, "Payment session is missing an order.");

  const order = await Order.findById(orderId);
  if (!order) return sendError(res, 404, "Order not found.");
  if (order.buyerId !== req.user!.id) {
    return sendError(res, 403, "You cannot verify this payment.");
  }

  if (session.payment_status !== "paid") {
    order.paymentStatus = "failed";
    order.orderStatus = "failed";
    await order.save();
    return sendError(res, 402, "Payment has not been completed.");
  }

  const paid = await markOrderPaid(orderId, session.id, {
    paymentStatus: session.payment_status,
    amountTotal: session.amount_total,
    currency: session.currency,
    customerEmail: session.customer_details?.email ?? order.buyerEmail,
  });

  return sendSuccess(res, paid);
});

router.post("/sandbox-confirm", verifyToken, async (req, res) => {
  if (stripe) {
    return sendError(res, 400, "Sandbox confirmation is disabled when Stripe is configured.");
  }
  const order = await Order.findById(req.body.orderId);
  if (!order) return sendError(res, 404, "Order not found.");
  if (order.buyerId !== req.user!.id) {
    return sendError(res, 403, "You cannot confirm this payment.");
  }
  if (order.paymentStatus === "paid") return sendSuccess(res, order);

  const paid = await markOrderPaid(String(order._id), `sandbox_${order.orderNumber}`, {
    gateway: "sandbox",
    paymentStatus: "paid",
    amount: order.total,
    verifiedBy: "express",
  });
  if (paid) {
    paid.paymentGateway = "sandbox";
    await paid.save();
  }
  return sendSuccess(res, paid);
});

router.post("/cancel", verifyToken, async (req, res) => {
  const order = await Order.findById(req.body.orderId);
  if (!order) return sendError(res, 404, "Order not found.");
  if (order.buyerId !== req.user!.id) {
    return sendError(res, 403, "You cannot cancel this order.");
  }
  if (order.paymentStatus === "paid") {
    return sendError(res, 400, "Paid orders cannot be cancelled here.");
  }
  order.paymentStatus = "cancelled";
  order.orderStatus = "cancelled";
  await order.save();
  return sendSuccess(res, order);
});

export default router;
