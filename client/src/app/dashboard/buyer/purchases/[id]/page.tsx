"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { api, formatPrice } from "@/lib/api";

type Order = {
  orderNumber: string;
  createdAt: string;
  paidAt?: string;
  buyerEmail: string;
  items: Array<{ name: string; price: number; sellerName: string }>;
  subtotal: number;
  discount: number;
  total: number;
  paymentStatus: string;
  orderStatus: string;
  paymentGateway: string;
  transactionId: string;
};

export default function BuyerOrderDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    api<Order>(`/api/orders/${id}`).then(setOrder);
  }, [id]);

  return (
    <DashboardShell role="buyer" title="Order Details">
      {!order ? (
        <p className="text-muted">Loading order...</p>
      ) : (
        <div className="max-w-2xl space-y-3 rounded-[24px] border border-line bg-paper-strong p-6">
          <p>Order ID: {order.orderNumber}</p>
          <p>Date: {new Date(order.createdAt).toLocaleString()}</p>
          <p>Payment: {order.paymentStatus}</p>
          <p>Status: {order.orderStatus}</p>
          <p>Gateway: {order.paymentGateway}</p>
          <p>Transaction: {order.transactionId || "Pending"}</p>
          {order.items.map((item) => (
            <p key={item.name} className="flex justify-between text-sm">
              <span>{item.name} · {item.sellerName}</span>
              <span>{formatPrice(item.price)}</span>
            </p>
          ))}
          <p>Subtotal: {formatPrice(order.subtotal)}</p>
          <p>Discount: {formatPrice(order.discount)}</p>
          <p className="font-semibold">Total: {formatPrice(order.total)}</p>
        </div>
      )}
    </DashboardShell>
  );
}
