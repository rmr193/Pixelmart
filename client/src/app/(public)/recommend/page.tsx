"use client";

import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { ProductCard } from "@/components/product-card";
import { api } from "@/lib/api";
import type { Product } from "@/lib/types";

export default function RecommendPage() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [items, setItems] = useState<Product[]>([]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    try {
      const result = await api<{ message: string; recommendations: Product[] }>("/api/ai/recommend", {
        method: "POST",
        auth: false,
        body: JSON.stringify({ query }),
      });
      setMessage(result.message);
      setItems(result.recommendations);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Recommendation failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
      <h1 className="display text-5xl">AI product finder</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Describe the asset you need. PixelMart asks the server-side recommendation service and returns matching catalog items.
      </p>
      <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-3 sm:flex-row">
        <input value={query} onChange={(e) => setQuery(e.target.value)} className="h-12 flex-1 rounded-full border border-line px-4" placeholder="I need a quiet Figma dashboard kit" required />
        <button className="h-12 rounded-full bg-copper px-6 text-white">{loading ? "Finding matches..." : "Recommend"}</button>
      </form>
      {loading ? <p className="mt-8 text-muted">Waiting for recommendations...</p> : null}
      {message ? <p className="mt-6 text-sm text-muted">{message}</p> : null}
      <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {items.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </div>
  );
}
