import { Product } from "../models/Product.js";
import { Review } from "../models/Review.js";

export async function refreshProductRating(productId: string) {
  const [stats] = await Review.aggregate([
    { $match: { productId, removed: false } },
    {
      $group: {
        _id: "$productId",
        rating: { $avg: "$rating" },
        reviewCount: { $sum: 1 },
      },
    },
  ]);

  await Product.findByIdAndUpdate(productId, {
    rating: stats ? Number(stats.rating.toFixed(2)) : 0,
    reviewCount: stats?.reviewCount ?? 0,
  });
}
