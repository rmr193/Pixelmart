"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard-shell";
import { ProductCard } from "@/components/product-card";
import { api } from "@/lib/api";
import type { Product } from "@/lib/types";

export default function WishlistPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setProducts(await api<Product[]>("/api/users/wishlist"));
    setLoading(false);
  }

  useEffect(() => {
    load().catch((error) => toast.error(error instanceof Error ? error.message : "Could not load wishlist."));
  }, []);

  return (
    <DashboardShell role="buyer" title="Wishlist">
      {loading ? <p className="text-muted">Loading wishlist...</p> : null}
      {!loading && !products.length ? <p className="text-muted">Your wishlist is empty.</p> : null}
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {products.map((product) => (
          <div key={product._id} className="space-y-3">
            <ProductCard product={product} />
            <button
              className="text-sm text-copper"
              onClick={async () => {
                await api(`/api/users/wishlist/${product._id}`, { method: "DELETE" });
                toast.success("Removed from wishlist.");
                load();
              }}
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </DashboardShell>
  );
}
