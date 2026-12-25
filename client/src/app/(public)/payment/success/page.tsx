"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { AuthGuard } from "@/components/auth-guard";
import { api } from "@/lib/api";
import { writeCart } from "@/lib/cart";

function SuccessContent() {
  const params = useSearchParams();
  const [message, setMessage] = useState("Verifying payment...");

  useEffect(() => {
    const sessionId = params.get("session_id");
    const sandbox = params.get("sandbox");
    if (sandbox) {
      writeCart([]);
      setMessage("Payment verified. Your downloads are ready.");
      return;
    }
    if (!sessionId) {
      setMessage("Missing payment session.");
      return;
    }
    api("/api/payments/verify", {
      method: "POST",
      body: JSON.stringify({ sessionId }),
    })
      .then(() => {
        writeCart([]);
        setMessage("Payment verified. Your downloads are ready.");
      })
      .catch((error) => setMessage(error instanceof Error ? error.message : "Payment verification failed."));
  }, [params]);

  return (
    <AuthGuard>
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="display text-5xl">Payment Success</h1>
        <p className="mt-4 text-muted">{message}</p>
        <Link href="/dashboard/buyer/purchases" className="mt-8 inline-flex h-12 items-center rounded-full bg-copper px-6 text-white">
          View purchases
        </Link>
      </div>
    </AuthGuard>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense>
      <SuccessContent />
    </Suspense>
  );
}
