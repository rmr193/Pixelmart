import mongoose, { Schema } from "mongoose";

const orderItemSchema = new Schema(
  {
    productId: { type: String, required: true },
    name: { type: String, required: true },
    thumbnail: { type: String, required: true },
    sellerId: { type: String, required: true },
    sellerName: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, default: 1 },
    commission: { type: Number, required: true },
    netEarnings: { type: Number, required: true },
  },
  { _id: false }
);

const orderSchema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    buyerId: { type: String, required: true, index: true },
    buyerEmail: { type: String, required: true, index: true },
    buyerName: { type: String, required: true },
    items: { type: [orderItemSchema], default: [] },
    subtotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    total: { type: Number, required: true },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "cancelled"],
      default: "pending",
      index: true,
    },
    orderStatus: {
      type: String,
      enum: ["pending", "completed", "cancelled", "failed"],
      default: "pending",
      index: true,
    },
    paymentGateway: { type: String, default: "stripe" },
    transactionId: { type: String, default: "", index: true },
    stripeSessionId: { type: String, default: "" },
    validationDetails: { type: Schema.Types.Mixed, default: {} },
    paidAt: { type: Date, default: null },
  },
  { timestamps: true }
);

orderSchema.index({ buyerId: 1, createdAt: -1 });
orderSchema.index({ "items.sellerId": 1, paymentStatus: 1 });

export const Order = mongoose.model("Order", orderSchema);
