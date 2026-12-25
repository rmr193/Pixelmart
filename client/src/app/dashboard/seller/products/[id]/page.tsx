"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard-shell";
import { api } from "@/lib/api";
import type { Product } from "@/lib/types";

type Category = { _id: string; name: string };

export default function UpdateProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api<Product>(`/api/products/${id}`).then(setProduct);
    api<Category[]>("/api/products/categories", { auth: false }).then(setCategories).catch(() => undefined);
  }, [id]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!product) return;
    const form = new FormData(event.currentTarget);
    setLoading(true);
    try {
      await api(`/api/products/${product._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: form.get("name"),
          category: form.get("category"),
          shortDescription: form.get("shortDescription"),
          description: form.get("description"),
          price: Number(form.get("price")),
          discountPrice: form.get("discountPrice") ? Number(form.get("discountPrice")) : null,
          tags: String(form.get("tags") ?? "")
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean),
          fileType: form.get("fileType"),
          fileSize: form.get("fileSize"),
          thumbnail: form.get("thumbnail"),
        }),
      });
      toast.success("Product updated. Important changes return to pending review.");
      router.push("/dashboard/seller/products");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update product.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardShell role="seller" title="Update Product">
      {!product ? (
        <p className="text-muted">Loading product...</p>
      ) : (
        <form onSubmit={onSubmit} className="grid max-w-3xl gap-4 rounded-[24px] border border-line bg-paper-strong p-6">
          <input name="name" required defaultValue={product.name} className="h-12 rounded-full border border-line px-4" />
          <select name="category" required defaultValue={product.category} className="h-12 rounded-full border border-line px-4">
            {(categories.length ? categories.map((item) => item.name) : [product.category]).map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
          <input name="shortDescription" required defaultValue={product.shortDescription} className="h-12 rounded-full border border-line px-4" />
          <textarea name="description" required defaultValue={product.description} className="min-h-32 rounded-2xl border border-line p-4" />
          <input name="thumbnail" defaultValue={product.thumbnail} className="h-12 rounded-full border border-line px-4" />
          <input name="price" type="number" required defaultValue={product.price} className="h-12 rounded-full border border-line px-4" />
          <input name="discountPrice" type="number" defaultValue={product.discountPrice ?? ""} className="h-12 rounded-full border border-line px-4" />
          <input name="tags" defaultValue={product.tags?.join(", ")} className="h-12 rounded-full border border-line px-4" />
          <input name="fileType" required defaultValue={product.fileType} className="h-12 rounded-full border border-line px-4" />
          <input name="fileSize" required defaultValue={product.fileSize} className="h-12 rounded-full border border-line px-4" />
          <button disabled={loading} className="h-12 rounded-full bg-copper text-white">
            {loading ? "Saving..." : "Save changes"}
          </button>
        </form>
      )}
    </DashboardShell>
  );
}
