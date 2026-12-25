"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard-shell";
import { api } from "@/lib/api";
import type { Review } from "@/lib/types";

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);

  async function load() {
    setReviews(await api<Review[]>("/api/admin/reviews"));
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <DashboardShell role="admin" title="Review Management">
      <div className="space-y-4">
        {reviews.map((review) => (
          <article key={review._id} className="rounded-[24px] border border-line bg-paper-strong p-5">
            <p className="font-semibold">{review.buyerName} · {review.productName}</p>
            <p className="text-sm text-copper">{review.rating}/5</p>
            <p className="mt-2">{review.comment}</p>
            <button
              className="mt-3 text-sm text-copper"
              onClick={async () => {
                const reason = prompt("Moderation reason");
                if (!reason) return;
                await api(`/api/admin/reviews/${review._id}`, {
                  method: "DELETE",
                  body: JSON.stringify({ reason }),
                });
                toast.success("Review removed.");
                load();
              }}
            >
              Remove review
            </button>
          </article>
        ))}
      </div>
    </DashboardShell>
  );
}
