import mongoose, { Schema } from "mongoose";

const productSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    shortDescription: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true, index: true },
    thumbnail: { type: String, required: true },
    previewImages: { type: [String], default: [] },
    fileKey: { type: String, required: true },
    fileType: { type: String, required: true, index: true },
    fileSize: { type: String, required: true },
    price: { type: Number, required: true, min: 0, index: true },
    discountPrice: { type: Number, default: null },
    tags: { type: [String], default: [], index: true },
    sellerId: { type: String, required: true, index: true },
    sellerName: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "archived"],
      default: "pending",
      index: true,
    },
    rejectionReason: { type: String, default: "" },
    rating: { type: Number, default: 0, index: true },
    reviewCount: { type: Number, default: 0 },
    totalSales: { type: Number, default: 0, index: true },
    software: { type: String, default: "" },
  },
  { timestamps: true }
);

productSchema.index({ name: "text", description: "text", tags: "text", sellerName: "text", software: "text" });
productSchema.index({ status: 1, createdAt: -1 });
productSchema.index({ status: 1, totalSales: -1 });
productSchema.index({ status: 1, price: 1 });

export const Product = mongoose.model("Product", productSchema);
