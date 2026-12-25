"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth-guard";
import { api, formatPrice } from "@/lib/api";

type Order = {
  _id: string;
  orderNumber: string;
  total: number;
  items: Array<{ name: string; price: number }>;
};

function SandboxContent() {
  const params = useSearchParams();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const orderId = params.get("order");

  useEffect(() => {
    if (!orderId) return;
    api<Order>(`/api/orders/${orderId}`).then(setOrder).catch((error) => {
      toast.error(error instanceof Error ? error.message : "Order not found.");
    });
  }, [orderId]);

  async function confirm() {
    if (!orderId) return;
    setLoading(true);
    try {
      await api("/api/payments/sandbox-confirm", {
        method: "POST",
        body: JSON.stringify({ orderId }),
      });
      router.push(`/payment/success?order=${orderId}&sandbox=1`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Payment failed.");
      router.push("/payment/failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthGuard>
      <div className="mx-auto max-w-xl px-4 py-16">
        <h1 className="display text-4xl">Confirm payment</h1>
        <p className="mt-3 text-muted">
          Stripe is not configured, so PixelMart is using a server-verified sandbox checkout.
        </p>
        {order ? (
          <div className="mt-8 space-y-3 rounded-[28px] border border-line bg-paper-strong p-6">
            <p>Order {order.orderNumber}</p>
            {order.items.map((item) => (
              <p key={item.name} className="flex justify-between text-sm">
                <span>{item.name}</span>
                <span>{formatPrice(item.price)}</span>
              </p>
            ))}
            <p className="font-semibold">Total {formatPrice(order.total)}</p>
            <button disabled={loading} onClick={confirm} className="h-12 rounded-full bg-copper px-6 text-white">
              {loading ? "Verifying..." : "Confirm sandbox payment"}
            </button>
          </div>
        ) : (
          <p className="mt-8 text-muted">Loading order...</p>
        )}
      </div>
    </AuthGuard>
  );
}

export default function SandboxPaymentPage() {
  return (
    <Suspense>
      <SandboxContent />
    </Suspense>
  );
}
