"use client";

import { useEffect, useState } from "react";
import { Bar, BarChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { DashboardShell } from "@/components/dashboard-shell";
import { api, formatPrice } from "@/lib/api";

type AdminStats = {
  totalUsers: number;
  totalSellers: number;
  totalBuyers: number;
  totalProducts: number;
  pendingApprovals: number;
  totalOrders: number;
  grossRevenue: number;
  monthly: Array<{ _id: { month: number; year: number }; sales: number; revenue: number }>;
  registrations: Array<{ _id: { month: number; year: number }; count: number }>;
  categories: Array<{ _id: string; count: number }>;
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<AdminStats>("/api/dashboard/admin")
      .then(setStats)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load statistics."));
  }, []);

  return (
    <DashboardShell role="admin" title="Overview">
      {error ? (
        <p className="text-copper">{error}</p>
      ) : !stats ? (
        <p className="text-muted">Loading statistics...</p>
      ) : (
        <div className="space-y-8">
          <div className="grid gap-4 md:grid-cols-4">
            {[
              ["Users", stats.totalUsers],
              ["Sellers", stats.totalSellers],
              ["Buyers", stats.totalBuyers],
              ["Products", stats.totalProducts],
              ["Pending", stats.pendingApprovals],
              ["Orders", stats.totalOrders],
              ["Revenue", formatPrice(stats.grossRevenue)],
            ].map(([label, value]) => (
              <div key={label} className="rounded-[24px] border border-line bg-paper-strong p-5">
                <p className="text-sm text-muted">{label}</p>
                <p className="display mt-2 text-3xl">{value}</p>
              </div>
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="h-80 rounded-[24px] border border-line bg-paper-strong p-5">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.monthly.map((item) => ({ name: `${item._id.month}/${item._id.year}`, revenue: item.revenue }))}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="#234136" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="h-80 rounded-[24px] border border-line bg-paper-strong p-5">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={stats.categories.map((item) => ({ name: item._id, value: item.count }))} dataKey="value" nameKey="name" fill="#c4511a" />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
