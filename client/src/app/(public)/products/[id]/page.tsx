"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth-guard";
import { api, assetUrl, formatPrice } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { addToCart, toggleCompare } from "@/lib/cart";
import type { Product } from "@/lib/types";

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [product, setProduct] = useState<Product | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  useEffect(() => {
    api<Product>(`/api/products/${id}`, { auth: false }).then(setProduct).catch(() => {
      toast.error("Product not found.");
    });
  }, [id]);

  if (!product) {
    return <p className="py-20 text-center text-muted">Loading product...</p>;
  }

  const price = product.discountPrice || product.price;

  function requireLogin(next: string) {
    if (!session) {
      router.push(`/login?callbackUrl=${encodeURIComponent(next)}`);
      return false;
    }
    return true;
  }

  async function submitReview(event: FormEvent) {
    event.preventDefault();
    if (!product) return;
    try {
      await api("/api/reviews", {
        method: "POST",
        body: JSON.stringify({ productId: product._id, rating, comment }),
      });
      toast.success("Review published.");
      const refreshed = await api<Product>(`/api/products/${id}`, { auth: false });
      setProduct(refreshed);
      setComment("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save review.");
    }
  }

  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
      <div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={assetUrl(product.thumbnail)} alt={product.name} className="aspect-[4/3] w-full rounded-[32px] object-cover" />
        <div className="mt-4 grid grid-cols-3 gap-3">
          {(product.previewImages?.length ? product.previewImages : [product.thumbnail]).map((image) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={image} src={assetUrl(image)} alt="" className="aspect-[4/3] rounded-2xl object-cover" />
          ))}
        </div>
      </div>
      <div>
        <p className="text-sm uppercase tracking-[0.18em] text-copper">{product.category}</p>
        <h1 className="display mt-3 text-5xl">{product.name}</h1>
        <p className="mt-4 text-lg leading-8 text-muted">{product.shortDescription}</p>
        <div className="mt-6 flex items-end gap-3">
          <p className="text-3xl font-semibold">{formatPrice(price)}</p>
          {product.discountPrice ? <p className="text-muted line-through">{formatPrice(product.price)}</p> : null}
        </div>
        <p className="mt-4 text-sm">
          Seller:{" "}
          <Link href={`/sellers/${product.sellerId}`} className="text-copper">
            {product.seller?.name || product.sellerName}
          </Link>
        </p>
        <p className="mt-2 text-sm text-muted">
          {product.fileType} · {product.fileSize} · Rating {product.rating.toFixed(1)} · Updated{" "}
          {new Date(product.updatedAt).toLocaleDateString()}
        </p>
        <p className="mt-6 leading-8">{product.description}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {product.tags?.map((tag) => (
            <span key={tag} className="rounded-full bg-forest-soft px-3 py-1 text-xs">
              {tag}
            </span>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            onClick={() => {
              addToCart(product._id);
              if (!requireLogin(`/products/${product._id}`)) return;
              toast.success("Added to cart.");
            }}
            className="h-12 rounded-full border border-line px-5"
          >
            Add to Cart
          </button>
          <button
            onClick={() => {
              addToCart(product._id);
              if (!requireLogin("/checkout")) return;
              router.push("/checkout");
            }}
            className="h-12 rounded-full bg-copper px-5 text-white"
          >
            Buy Now
          </button>
          <button
            onClick={() => {
              toggleCompare(product._id);
              toast.success("Comparison list updated.");
            }}
            className="h-12 rounded-full border border-line px-5"
          >
            Compare
          </button>
          <button
            onClick={async () => {
              if (!requireLogin(`/products/${product._id}`)) return;
              await api(`/api/users/wishlist/${product._id}`, { method: "POST" });
              toast.success("Saved to wishlist.");
            }}
            className="h-12 rounded-full border border-line px-5"
          >
            Wishlist
          </button>
        </div>
      </div>
      <section className="lg:col-span-2">
        <h2 className="display text-3xl">Verified reviews</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {product.reviews?.length ? (
            product.reviews.map((review) => (
              <article key={review._id} className="rounded-[24px] border border-line bg-paper-strong p-5">
                <p className="font-semibold">{review.buyerName}</p>
                <p className="text-sm text-copper">{review.rating}/5</p>
                <p className="mt-3 leading-7">{review.comment}</p>
              </article>
            ))
          ) : (
            <p className="text-muted">No reviews yet.</p>
          )}
        </div>
        {session ? (
          <AuthGuard>
            <form onSubmit={submitReview} className="mt-8 max-w-xl space-y-3 rounded-[24px] border border-line bg-paper-strong p-5">
              <h3 className="display text-2xl">Write a review</h3>
              <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="h-11 w-full rounded-full border border-line px-3">
                {[5, 4, 3, 2, 1].map((value) => (
                  <option key={value} value={value}>
                    {value} stars
                  </option>
                ))}
              </select>
              <textarea value={comment} onChange={(e) => setComment(e.target.value)} className="min-h-28 w-full rounded-2xl border border-line p-3" required />
              <button className="h-11 rounded-full bg-ink px-5 text-paper-strong">Submit review</button>
            </form>
          </AuthGuard>
        ) : null}
      </section>
    </div>
  );
}
