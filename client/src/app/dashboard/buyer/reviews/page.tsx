"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard-shell";
import { api } from "@/lib/api";
import type { Review } from "@/lib/types";

export default function BuyerReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState({ rating: 5, comment: "" });

  async function load() {
    setReviews(await api<Review[]>("/api/reviews/mine"));
    setLoading(false);
  }

  useEffect(() => {
    load().catch((error) => toast.error(error instanceof Error ? error.message : "Could not load reviews."));
  }, []);

  return (
    <DashboardShell role="buyer" title="My Reviews">
      <div className="space-y-4">
        {loading ? <p className="text-muted">Loading reviews...</p> : null}
        {!loading && !reviews.length ? <p className="text-muted">You have not published any reviews yet.</p> : null}
        {reviews.map((review) => (
          <article key={review._id} className="rounded-[24px] border border-line bg-paper-strong p-5">
            <p className="font-semibold">{review.productName}</p>
            {editing === review._id ? (
              <div className="mt-3 space-y-3">
                <select
                  value={draft.rating}
                  onChange={(e) => setDraft({ ...draft, rating: Number(e.target.value) })}
                  className="h-11 rounded-full border border-line px-3"
                >
                  {[5, 4, 3, 2, 1].map((value) => (
                    <option key={value} value={value}>{value} stars</option>
                  ))}
                </select>
                <textarea
                  value={draft.comment}
                  onChange={(e) => setDraft({ ...draft, comment: e.target.value })}
                  className="min-h-24 w-full rounded-2xl border border-line p-3"
                />
                <div className="flex gap-3">
                  <button
                    className="text-sm text-copper"
                    onClick={async () => {
                      await api(`/api/reviews/${review._id}`, {
                        method: "PATCH",
                        body: JSON.stringify(draft),
                      });
                      toast.success("Review updated.");
                      setEditing(null);
                      load();
                    }}
                  >
                    Save
                  </button>
                  <button className="text-sm" onClick={() => setEditing(null)}>Cancel</button>
                </div>
              </div>
            ) : (
              <>
                <p className="text-sm text-copper">{review.rating}/5</p>
                <p className="mt-2">{review.comment}</p>
                <div className="mt-3 flex gap-4">
                  <button
                    className="text-sm text-copper"
                    onClick={() => {
                      setEditing(review._id);
                      setDraft({ rating: review.rating, comment: review.comment });
                    }}
                  >
                    Update
                  </button>
                  <button
                    className="text-sm text-copper"
                    onClick={async () => {
                      await api(`/api/reviews/${review._id}`, { method: "DELETE" });
                      toast.success("Review deleted.");
                      load();
                    }}
                  >
                    Delete
                  </button>
                </div>
              </>
            )}
          </article>
        ))}
      </div>
    </DashboardShell>
  );
}
