"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import { SearchBar } from "@/components/search-bar";
import { api } from "@/lib/api";
import type { Paginated, Product } from "@/lib/types";

const fallbackCategories = [
  "Website Templates",
  "UI Kits",
  "Source Code",
  "Graphics",
  "Illustrations",
  "E-books",
  "Presentations",
];

function ExploreContent() {
  const params = useSearchParams();
  const router = useRouter();
  const [data, setData] = useState<Paginated<Product> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [categories, setCategories] = useState(fallbackCategories);

  const query = useMemo(() => params.toString(), [params]);

  useEffect(() => {
    api<Array<{ name: string }>>("/api/products/categories", { auth: false })
      .then((items) => {
        if (items.length) setCategories(items.map((item) => item.name));
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    setLoading(true);
    setError("");
    api<Paginated<Product>>(`/api/products?${query}`, { auth: false })
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load products."))
      .finally(() => setLoading(false));
  }, [query]);

  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.set("page", "1");
    router.push(`/products?${next.toString()}`);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
      <h1 className="display text-5xl">Explore Products</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Search, filter, and sort approved digital products from the PixelMart catalog.
      </p>
      <div className="mt-8">
        <SearchBar initial={params.get("search") ?? ""} />
      </div>
      <div className="mt-8 grid gap-4 rounded-[28px] border border-line bg-paper-strong p-5 md:grid-cols-5">
        <select className="h-11 rounded-full border border-line px-3" value={params.get("category") ?? ""} onChange={(e) => update("category", e.target.value)}>
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
        <input className="h-11 rounded-full border border-line px-3" placeholder="Min price" defaultValue={params.get("minPrice") ?? ""} onBlur={(e) => update("minPrice", e.target.value)} />
        <input className="h-11 rounded-full border border-line px-3" placeholder="Max price" defaultValue={params.get("maxPrice") ?? ""} onBlur={(e) => update("maxPrice", e.target.value)} />
        <select className="h-11 rounded-full border border-line px-3" value={params.get("rating") ?? ""} onChange={(e) => update("rating", e.target.value)}>
          <option value="">Any rating</option>
          <option value="4">4+</option>
          <option value="3">3+</option>
        </select>
        <select className="h-11 rounded-full border border-line px-3" value={params.get("sort") ?? "recent"} onChange={(e) => update("sort", e.target.value)}>
          <option value="recent">Recently Added</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="popular">Best Selling</option>
        </select>
        <select className="h-11 rounded-full border border-line px-3 md:col-span-2" value={params.get("fileType") ?? ""} onChange={(e) => update("fileType", e.target.value)}>
          <option value="">All file types</option>
          {["HTML", "FIG", "ZIP", "PDF", "SVG", "PPTX", "OTF"].map((type) => (
            <option key={type}>{type}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="py-16 text-center text-muted">Loading products...</p>
      ) : error ? (
        <p className="py-16 text-center text-copper">{error}</p>
      ) : !data?.items.length ? (
        <div className="mt-10 rounded-[28px] border border-dashed border-line p-12 text-center">
          <h2 className="display text-3xl">No products match this search</h2>
          <p className="mt-3 text-muted">Try another keyword, category, or price range.</p>
        </div>
      ) : (
        <>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {data.items.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
          <div className="mt-10 flex items-center justify-center gap-3">
            <button
              disabled={data.page <= 1}
              onClick={() => update("page", String(data.page - 1))}
              className="rounded-full border border-line px-4 py-2 disabled:opacity-40"
            >
              Previous
            </button>
            <p className="text-sm text-muted">
              Page {data.page} of {data.totalPages} · {data.total} results
            </p>
            <button
              disabled={data.page >= data.totalPages}
              onClick={() => update("page", String(data.page + 1))}
              className="rounded-full border border-line px-4 py-2 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<p className="py-16 text-center text-muted">Loading products...</p>}>
      <ExploreContent />
    </Suspense>
  );
}
