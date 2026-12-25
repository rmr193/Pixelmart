"use client";

import { useEffect, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { DashboardShell } from "@/components/dashboard-shell";
import { api, formatPrice } from "@/lib/api";

type SellerStats = {
  totalProducts: number;
  approved: number;
  pending: number;
  rejected: number;
  totalSales: number;
  estimatedEarnings: number;
  averageRating: number;
  monthly: Array<{ _id: { month: number; year: number }; sales: number; earnings: number }>;
  bestSellers: Array<{ name: string; totalSales: number }>;
};

export default function SellerDashboardPage() {
  const [stats, setStats] = useState<SellerStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<SellerStats>("/api/dashboard/seller")
      .then(setStats)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load statistics."));
  }, []);

  const chart = stats?.monthly.map((item) => ({
    name: `${item._id.month}/${item._id.year}`,
    sales: item.sales,
    earnings: item.earnings,
  })) ?? [];

  return (
    <DashboardShell role="seller" title="Overview">
      {error ? (
        <p className="text-copper">{error}</p>
      ) : !stats ? (
        <p className="text-muted">Loading statistics...</p>
      ) : (
        <div className="space-y-8">
          <div className="grid gap-4 md:grid-cols-4">
            {[
              ["Products", stats.totalProducts],
              ["Approved", stats.approved],
              ["Pending", stats.pending],
              ["Rejected", stats.rejected],
              ["Sales", stats.totalSales],
              ["Earnings", formatPrice(stats.estimatedEarnings)],
              ["Avg rating", stats.averageRating],
            ].map(([label, value]) => (
              <div key={label} className="rounded-[24px] border border-line bg-paper-strong p-5">
                <p className="text-sm text-muted">{label}</p>
                <p className="display mt-2 text-3xl">{value}</p>
              </div>
            ))}
          </div>
          <div className="h-80 rounded-[24px] border border-line bg-paper-strong p-5">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chart}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="earnings" fill="#c4511a" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="rounded-[24px] border border-line bg-paper-strong p-5">
            <h2 className="display text-2xl">Best-selling products</h2>
            {stats.bestSellers.map((product) => (
              <p key={product.name} className="mt-3 text-sm">
                {product.name} · {product.totalSales} sales
              </p>
            ))}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
