"use client";

import { useEffect, useState } from "react";
import { api, formatPrice } from "@/lib/api";
import { readCompare } from "@/lib/cart";
import type { Product } from "@/lib/types";

export default function ComparePage() {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    Promise.all(readCompare().map((id) => api<Product>(`/api/products/${id}`, { auth: false }))).then(setProducts);
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
      <h1 className="display text-5xl">Compare products</h1>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {products.map((product) => (
          <article key={product._id} className="rounded-[24px] border border-line bg-paper-strong p-5">
            <h2 className="display text-2xl">{product.name}</h2>
            <p className="mt-3 text-sm">Category: {product.category}</p>
            <p className="text-sm">Price: {formatPrice(product.discountPrice || product.price)}</p>
            <p className="text-sm">File type: {product.fileType}</p>
            <p className="text-sm">Rating: {Number(product.rating ?? 0).toFixed(1)}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
