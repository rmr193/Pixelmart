"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { api, formatPrice } from "@/lib/api";

type Order = {
  _id: string;
  orderNumber: string;
  buyerEmail: string;
  items: Array<{ name: string }>;
  total: number;
  orderStatus: string;
  createdAt: string;
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    api<{ items: Order[] }>(`/api/admin/orders?${params.toString()}`).then((data) => setOrders(data.items));
  }, [search, status]);

  return (
    <DashboardShell role="admin" title="Order Management">
      <div className="mb-4 flex gap-3">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search order ID or buyer email" className="h-11 rounded-full border border-line px-4" />
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-11 rounded-full border border-line px-4">
          <option value="">All statuses</option>
          <option>pending</option>
          <option>completed</option>
          <option>cancelled</option>
          <option>failed</option>
        </select>
      </div>
      <div className="overflow-x-auto rounded-[24px] border border-line bg-paper-strong">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line">
              {["Order", "Buyer", "Products", "Total", "Status", "Date"].map((heading) => (
                <th key={heading} className="px-4 py-3">{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order._id} className="border-b border-line/70">
                <td className="px-4 py-3">{order.orderNumber}</td>
                <td className="px-4 py-3">{order.buyerEmail}</td>
                <td className="px-4 py-3">{order.items.map((item) => item.name).join(", ")}</td>
                <td className="px-4 py-3">{formatPrice(order.total)}</td>
                <td className="px-4 py-3">{order.orderStatus}</td>
                <td className="px-4 py-3">{new Date(order.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
