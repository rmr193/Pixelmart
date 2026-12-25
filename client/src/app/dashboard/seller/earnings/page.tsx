"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { api, formatPrice } from "@/lib/api";

export default function SellerEarningsPage() {
  const [stats, setStats] = useState<{ grossSales: number; commission: number; estimatedEarnings: number } | null>(null);
  const [sales, setSales] = useState<Array<{ orderId: string; netEarnings: number; purchaseDate: string }>>([]);

  useEffect(() => {
    api<{ grossSales: number; commission: number; estimatedEarnings: number }>("/api/dashboard/seller").then(setStats);
    api<Array<{ orderId: string; netEarnings: number; purchaseDate: string }>>("/api/orders/seller/sales").then(setSales);
  }, []);

  return (
    <DashboardShell role="seller" title="Earnings">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-[24px] border border-line bg-paper-strong p-5">Gross sales: {formatPrice(stats?.grossSales ?? 0)}</div>
        <div className="rounded-[24px] border border-line bg-paper-strong p-5">Commission 10%: {formatPrice(stats?.commission ?? 0)}</div>
        <div className="rounded-[24px] border border-line bg-paper-strong p-5">Net earnings 90%: {formatPrice(stats?.estimatedEarnings ?? 0)}</div>
      </div>
      <div className="mt-6 rounded-[24px] border border-line bg-paper-strong p-5">
        {sales.map((sale, index) => (
          <p key={`${sale.orderId}-${index}`} className="mt-2 text-sm">
            {sale.orderId} · {formatPrice(sale.netEarnings)} · {new Date(sale.purchaseDate).toLocaleDateString()}
          </p>
        ))}
      </div>
    </DashboardShell>
  );
}
