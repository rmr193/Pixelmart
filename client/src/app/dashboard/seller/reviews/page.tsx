"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { api } from "@/lib/api";
import type { Review } from "@/lib/types";

export default function SellerReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState("");

  useEffect(() => {
    const query = rating ? `?rating=${rating}` : "";
    api<Review[]>(`/api/reviews/seller${query}`).then(setReviews);
  }, [rating]);

  return (
    <DashboardShell role="seller" title="Reviews">
      <select value={rating} onChange={(e) => setRating(e.target.value)} className="mb-6 h-11 rounded-full border border-line px-4">
        <option value="">All ratings</option>
        {[5, 4, 3, 2, 1].map((value) => (
          <option key={value} value={value}>{value} stars</option>
        ))}
      </select>
      <div className="space-y-4">
        {reviews.map((review) => (
          <article key={review._id} className="rounded-[24px] border border-line bg-paper-strong p-5">
            <p className="font-semibold">{review.productName}</p>
            <p className="text-sm text-copper">{review.rating}/5</p>
            <p className="mt-2">{review.comment}</p>
          </article>
        ))}
      </div>
    </DashboardShell>
  );
}
