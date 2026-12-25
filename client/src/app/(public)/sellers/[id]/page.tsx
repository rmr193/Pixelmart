"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ProductCard } from "@/components/product-card";
import { api, assetUrl } from "@/lib/api";
import type { Product } from "@/lib/types";

export default function SellerProfilePage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<{
    seller: { name: string; image?: string; bio?: string; storeName?: string; sellerVerified?: boolean };
    products: Product[];
  } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{
      seller: { name: string; image?: string; bio?: string; storeName?: string; sellerVerified?: boolean };
      products: Product[];
    }>(`/api/users/sellers/${id}`, { auth: false })
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : "Seller not found."));
  }, [id]);

  if (error) return <p className="py-20 text-center text-copper">{error}</p>;
  if (!data) return <p className="py-20 text-center text-muted">Loading seller...</p>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
      <div className="flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={assetUrl(data.seller.image)} alt={data.seller.name} className="h-20 w-20 rounded-full object-cover" />
        <div>
          <h1 className="display text-4xl">{data.seller.storeName || data.seller.name}</h1>
          <p className="text-muted">{data.seller.bio}</p>
          {data.seller.sellerVerified ? <p className="text-sm text-copper">Verified seller</p> : null}
        </div>
      </div>
      <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {data.products.length ? (
          data.products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))
        ) : (
          <p className="text-muted">This seller has no published products yet.</p>
        )}
      </div>
    </div>
  );
}
