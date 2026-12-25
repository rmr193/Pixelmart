"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Star } from "lucide-react";
import { assetUrl, formatPrice } from "@/lib/api";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const price = product.discountPrice || product.price;

  return (
    <motion.article
      whileHover={{ y: -6 }}
      className="flex h-full flex-col overflow-hidden rounded-[28px] border border-line bg-paper-strong shadow-[0_18px_40px_rgba(27,24,20,0.06)]"
    >
      <div className="aspect-[4/3] overflow-hidden bg-[#e7dfd2]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={assetUrl(product.thumbnail)}
          alt={product.name}
          className="h-full w-full object-cover"
        />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <p className="text-xs uppercase tracking-[0.18em] text-copper">
          {product.category}
        </p>
        <h3 className="display text-xl leading-tight">{product.name}</h3>
        <p className="text-sm text-muted">{product.sellerName}</p>
        <div className="mt-auto flex items-center justify-between gap-3">
          <div>
            <p className="font-semibold">{formatPrice(price)}</p>
            {product.discountPrice ? (
              <p className="text-xs text-muted line-through">
                {formatPrice(product.price)}
              </p>
            ) : null}
          </div>
          <p className="flex items-center gap-1 text-sm">
            <Star className="h-4 w-4 fill-copper text-copper" />
            {product.rating?.toFixed(1) ?? "0.0"}
          </p>
        </div>
        <Link
          href={`/products/${product._id}`}
          className="inline-flex h-11 items-center justify-center rounded-full bg-ink px-4 text-sm font-medium text-paper-strong transition hover:bg-copper"
        >
          View Details
        </Link>
      </div>
    </motion.article>
  );
}
