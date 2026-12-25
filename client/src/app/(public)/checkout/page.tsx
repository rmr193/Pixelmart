"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth-guard";
import { api, formatPrice } from "@/lib/api";
import { readCart } from "@/lib/cart";
import type { Product } from "@/lib/types";

export default function CheckoutPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const ids = readCart();
    Promise.all(ids.map((id) => api<Product>(`/api/products/${id}`, { auth: false }).catch(() => null))).then(
      (items) => setProducts(items.filter(Boolean) as Product[])
    );
  }, []);

  const subtotal = products.reduce((sum, product) => sum + product.price, 0);
  const total = products.reduce((sum, product) => sum + (product.discountPrice || product.price), 0);
  const discount = subtotal - total;

  async function pay() {
    setLoading(true);
    try {
      const result = await api<{ checkoutUrl: string }>("/api/orders/checkout", {
        method: "POST",
        body: JSON.stringify({ productIds: products.map((product) => product._id) }),
      });
      if (!result.checkoutUrl) throw new Error("Checkout did not return a payment URL.");
      const next = new URL(result.checkoutUrl, window.location.origin);
      if (next.origin === window.location.origin) {
        router.push(`${next.pathname}${next.search}`);
      } else {
        window.location.href = next.toString();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Checkout failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthGuard>
      <div className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="display text-5xl">Checkout</h1>
        {!products.length ? (
          <p className="mt-8 text-muted">Your cart is empty. Add a product before paying.</p>
        ) : (
          <div className="mt-8 space-y-4 rounded-[28px] border border-line bg-paper-strong p-6">
            {products.map((product) => (
              <div key={product._id} className="flex justify-between gap-4">
                <p>{product.name}</p>
                <p>{formatPrice(product.discountPrice || product.price)}</p>
              </div>
            ))}
            <div className="border-t border-line pt-4 text-sm">
              <p>Subtotal: {formatPrice(subtotal)}</p>
              <p>Discount: {formatPrice(discount)}</p>
              <p className="mt-2 text-lg font-semibold">Final amount: {formatPrice(total)}</p>
            </div>
            <button disabled={loading} onClick={pay} className="h-12 rounded-full bg-copper px-6 text-white">
              {loading ? "Starting payment..." : "Pay now"}
            </button>
          </div>
        )}
      </div>
    </AuthGuard>
  );
}
