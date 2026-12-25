"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard-shell";
import { api, downloadProduct, formatPrice } from "@/lib/api";

type Order = {
  _id: string;
  orderNumber: string;
  createdAt: string;
  items: Array<{ name: string; productId: string }>;
  total: number;
  paymentStatus: string;
  orderStatus: string;
  transactionId?: string;
};

export default function BuyerPurchasesPage() {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    api<Order[]>("/api/orders/mine").then(setOrders).catch((error) => {
      toast.error(error instanceof Error ? error.message : "Could not load purchases.");
    });
  }, []);

  return (
    <DashboardShell role="buyer" title="My Purchases">
      <div className="overflow-x-auto rounded-[24px] border border-line bg-paper-strong">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line">
              {["Order ID", "Date", "Products", "Total", "Payment", "Status", "Details", "Download"].map((heading) => (
                <th key={heading} className="px-4 py-3">{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order._id} className="border-b border-line/70">
                <td className="px-4 py-3">{order.orderNumber}</td>
                <td className="px-4 py-3">{new Date(order.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-3">{order.items.map((item) => item.name).join(", ")}</td>
                <td className="px-4 py-3">{formatPrice(order.total)}</td>
                <td className="px-4 py-3">{order.paymentStatus}</td>
                <td className="px-4 py-3">{order.orderStatus}</td>
                <td className="px-4 py-3">
                  <Link href={`/dashboard/buyer/purchases/${order._id}`} className="text-copper">
                    View
                  </Link>
                </td>
                <td className="px-4 py-3">
                  {order.paymentStatus === "paid"
                    ? order.items.map((item) => (
                        <button
                          key={item.productId}
                          className="mr-2 text-copper"
                          onClick={async () => {
                            try {
                              await downloadProduct(item.productId, `${item.name}.txt`);
                            } catch (error) {
                              toast.error(error instanceof Error ? error.message : "Download failed.");
                            }
                          }}
                        >
                          {item.name}
                        </button>
                      ))
                    : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
