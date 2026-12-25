"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { AuthGuard } from "@/components/auth-guard";
import { api } from "@/lib/api";

function CancelledContent() {
  const params = useSearchParams();

  useEffect(() => {
    const orderId = params.get("order");
    if (!orderId) return;
    api("/api/payments/cancel", {
      method: "POST",
      body: JSON.stringify({ orderId }),
    }).catch(() => undefined);
  }, [params]);

  return (
    <AuthGuard>
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="display text-5xl">Payment Cancelled</h1>
        <p className="mt-4 text-muted">Checkout was cancelled. Your cart is still available.</p>
        <Link href="/cart" className="mt-8 inline-flex h-12 items-center rounded-full bg-copper px-6 text-white">
          Return to cart
        </Link>
      </div>
    </AuthGuard>
  );
}

export default function PaymentCancelledPage() {
  return (
    <Suspense>
      <CancelledContent />
    </Suspense>
  );
}
