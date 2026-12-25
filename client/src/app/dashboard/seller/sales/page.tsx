"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { api, formatPrice } from "@/lib/api";

type Sale = {
  orderId: string;
  product: string;
  purchaseDate: string;
  quantity: number;
  grossSale: number;
  commission: number;
  netEarnings: number;
};

export default function SellerSalesPage() {
  const [sales, setSales] = useState<Sale[]>([]);

  useEffect(() => {
    api<Sale[]>("/api/orders/seller/sales").then(setSales);
  }, []);

  return (
    <DashboardShell role="seller" title="Sales">
      <div className="overflow-x-auto rounded-[24px] border border-line bg-paper-strong">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line">
              {["Order ID", "Product", "Date", "Qty", "Gross", "Commission", "Net"].map((heading) => (
                <th key={heading} className="px-4 py-3">{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sales.map((sale, index) => (
              <tr key={`${sale.orderId}-${index}`} className="border-b border-line/70">
                <td className="px-4 py-3">{sale.orderId}</td>
                <td className="px-4 py-3">{sale.product}</td>
                <td className="px-4 py-3">{new Date(sale.purchaseDate).toLocaleDateString()}</td>
                <td className="px-4 py-3">{sale.quantity}</td>
                <td className="px-4 py-3">{formatPrice(sale.grossSale)}</td>
                <td className="px-4 py-3">{formatPrice(sale.commission)}</td>
                <td className="px-4 py-3">{formatPrice(sale.netEarnings)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
