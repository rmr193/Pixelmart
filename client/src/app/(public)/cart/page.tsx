"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ProductCard } from "@/components/product-card";
import { api } from "@/lib/api";
import { readCart, writeCart } from "@/lib/cart";
import type { Product } from "@/lib/types";

export default function CartPage() {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    const ids = readCart();
    Promise.all(ids.map((id) => api<Product>(`/api/products/${id}`, { auth: false }).catch(() => null))).then(
      (items) => setProducts(items.filter(Boolean) as Product[])
    );
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
      <h1 className="display text-5xl">Cart</h1>
      {!products.length ? (
        <p className="mt-8 text-muted">Your cart is empty.</p>
      ) : (
        <>
          <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {products.map((product) => (
              <div key={product._id} className="space-y-3">
                <ProductCard product={product} />
                <button
                  onClick={() => {
                    writeCart(readCart().filter((id) => id !== product._id));
                    setProducts((current) => current.filter((item) => item._id !== product._id));
                  }}
                  className="text-sm text-copper"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <Link href="/checkout" className="mt-8 inline-flex h-12 items-center rounded-full bg-copper px-6 text-white">
            Proceed to checkout
          </Link>
        </>
      )}
    </div>
  );
}
