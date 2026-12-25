"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { api, formatPrice } from "@/lib/api";

type BuyerStats = {
  totalPurchases: number;
  totalSpent: number;
  downloadable: number;
  totalReviews: number;
  recentPurchases: Array<{ orderNumber: string; total: number }>;
  recentDownloads: Array<{ name: string }>;
};

export default function BuyerDashboardPage() {
  const [stats, setStats] = useState<BuyerStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<BuyerStats>("/api/dashboard/buyer")
      .then(setStats)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load statistics."));
  }, []);

  return (
    <DashboardShell role="buyer" title="Overview">
      {error ? (
        <p className="text-copper">{error}</p>
      ) : !stats ? (
        <p className="text-muted">Loading statistics...</p>
      ) : (
        <div className="space-y-8">
          <div className="grid gap-4 md:grid-cols-4">
            {[
              ["Purchases", stats.totalPurchases],
              ["Amount spent", formatPrice(stats.totalSpent)],
              ["Downloads", stats.downloadable],
              ["Reviews", stats.totalReviews],
            ].map(([label, value]) => (
              <div key={label} className="rounded-[24px] border border-line bg-paper-strong p-5">
                <p className="text-sm text-muted">{label}</p>
                <p className="display mt-2 text-3xl">{value}</p>
              </div>
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-[24px] border border-line bg-paper-strong p-5">
              <h2 className="display text-2xl">Recent purchases</h2>
              {stats.recentPurchases.map((order) => (
                <p key={order.orderNumber} className="mt-3 text-sm">
                  {order.orderNumber} · {formatPrice(order.total)}
                </p>
              ))}
            </div>
            <div className="rounded-[24px] border border-line bg-paper-strong p-5">
              <h2 className="display text-2xl">Recent downloads</h2>
              {stats.recentDownloads.map((item, index) => (
                <p key={`${item.name}-${index}`} className="mt-3 text-sm">
                  {item.name}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
