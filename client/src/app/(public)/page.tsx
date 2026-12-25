"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/reveal";
import { SearchBar } from "@/components/search-bar";
import { api, assetUrl } from "@/lib/api";
import type { Product, Review } from "@/lib/types";

type Creator = {
  id: string;
  name: string;
  image: string;
  productCount: number;
};

export default function HomePage() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [trending, setTrending] = useState<Product[]>([]);
  const [recent, setRecent] = useState<Product[]>([]);
  const [creators, setCreators] = useState<Creator[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      api<Product[]>("/api/products/featured", { auth: false }),
      api<Product[]>("/api/products/trending", { auth: false }),
      api<Product[]>("/api/products/recent", { auth: false }),
      api<Creator[]>("/api/products/creators", { auth: false }),
      api<Review[]>("/api/reviews/featured", { auth: false }),
    ])
      .then(([featuredItems, trendingItems, recentItems, creatorItems, reviewItems]) => {
        setFeatured(featuredItems);
        setTrending(trendingItems);
        setRecent(recentItems);
        setCreators(creatorItems);
        setReviews(reviewItems);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load the marketplace."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
        <Reveal>
          <p className="mb-4 text-sm uppercase tracking-[0.22em] text-copper">
            Independent digital goods
          </p>
          <h1 className="display max-w-xl text-5xl leading-[1.05] md:text-6xl">
            Find studio-ready assets from working creators.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted">
            PixelMart is a marketplace for templates, UI kits, source code, and
            downloadable craft. Search by product, creator, software, or asset type.
          </p>
          <div className="mt-8">
            <SearchBar />
          </div>
          <Link
            href="/products"
            className="mt-6 inline-flex h-12 items-center rounded-full bg-ink px-6 text-sm font-semibold text-paper-strong"
          >
            Explore Products
          </Link>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="grid grid-cols-2 gap-4">
            {[
              ["Templates", "https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?auto=format&fit=crop&w=800&q=80"],
              ["UI Kits", "https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=800&q=80"],
              ["Source", "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=800&q=80"],
              ["Graphics", "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80"],
            ].map(([label, src]) => (
              <div key={label} className="overflow-hidden rounded-[28px] border border-line bg-paper-strong">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={label} className="aspect-[4/3] w-full object-cover" />
                <p className="px-4 py-3 text-sm font-medium">{label}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {loading ? (
        <p className="px-4 py-10 text-center text-muted">Loading marketplace...</p>
      ) : error ? (
        <p className="px-4 py-10 text-center text-copper">{error}</p>
      ) : (
        <>
          <Section title="Featured Products" items={featured} />
          <Section title="Trending Products" items={trending} />
          <section className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
            <Reveal>
              <h2 className="display mb-8 text-4xl">Featured Creators</h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {creators.map((creator) => (
                  <Link
                    key={creator.id}
                    href={`/sellers/${creator.id}`}
                    className="flex items-center gap-4 rounded-[28px] border border-line bg-paper-strong p-5"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={assetUrl(creator.image)}
                      alt={creator.name}
                      className="h-16 w-16 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-semibold">{creator.name}</p>
                      <p className="text-sm text-muted">
                        {creator.productCount} published products
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </Reveal>
          </section>
          <section className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
            <Reveal>
              <h2 className="display mb-8 text-4xl">Why Choose PixelMart</h2>
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
                {[
                  ["Secure purchases", "Checkout is created and verified by the PixelMart server."],
                  ["Instant downloads", "Paid orders unlock private files from the buyer dashboard."],
                  ["Creator tools", "Sellers submit products, track sales, and review earnings."],
                  ["Transparent listings", "Every product shows price, license context, ratings, and file details."],
                ].map(([title, copy]) => (
                  <div key={title} className="rounded-[28px] border border-line bg-paper-strong p-6">
                    <h3 className="display text-2xl">{title}</h3>
                    <p className="mt-3 text-sm leading-7 text-muted">{copy}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </section>
          <section className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
            <Reveal>
              <h2 className="display mb-8 text-4xl">Customer Reviews</h2>
              <div className="grid gap-5 md:grid-cols-2">
                {reviews.slice(0, 4).map((review) => (
                  <article key={review._id} className="rounded-[28px] border border-line bg-paper-strong p-6">
                    <p className="text-sm text-copper">{review.productName}</p>
                    <p className="mt-3 leading-7">{review.comment}</p>
                    <p className="mt-4 text-sm text-muted">
                      {review.buyerName} · {review.rating}/5
                    </p>
                  </article>
                ))}
              </div>
            </Reveal>
          </section>
          <Section title="Recently Added Products" items={recent} />
          <section className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
            <Reveal>
              <div className="rounded-[32px] bg-forest px-8 py-12 text-paper-strong">
                <h2 className="display text-4xl">How PixelMart works</h2>
                <div className="mt-8 grid gap-6 md:grid-cols-3">
                  <p>1. Search approved products and inspect the full listing.</p>
                  <p>2. Sign in, add assets to cart, and complete checkout.</p>
                  <p>3. Download files instantly and leave a verified review.</p>
                </div>
                <Link
                  href="/become-a-seller"
                  className="mt-8 inline-flex h-12 items-center rounded-full bg-copper px-6 text-sm font-semibold"
                >
                  Become a Seller
                </Link>
              </div>
            </Reveal>
          </section>
        </>
      )}
    </div>
  );
}

function Section({ title, items }: { title: string; items: Product[] }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
      <Reveal>
        <h2 className="display mb-8 text-4xl">{title}</h2>
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </Reveal>
    </section>
  );
}
