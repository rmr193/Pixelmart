import mongoose, { Schema } from "mongoose";

const sellerApplicationSchema = new Schema(
  {
    userId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    storeName: { type: String, required: true },
    storeDescription: { type: String, required: true },
    portfolioUrl: { type: String, default: "" },
    experience: { type: String, default: "" },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },
    reviewNote: { type: String, default: "" },
    verificationStatus: {
      type: String,
      enum: ["none", "pending", "approved", "rejected"],
      default: "none",
    },
    verificationNote: { type: String, default: "" },
    verificationDocument: { type: String, default: "" },
  },
  { timestamps: true }
);

export const SellerApplication = mongoose.model(
  "SellerApplication",
  sellerApplicationSchema
);
