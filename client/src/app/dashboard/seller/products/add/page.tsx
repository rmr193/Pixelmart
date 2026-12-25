"use client";

import { FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard-shell";
import { api } from "@/lib/api";

type Category = { _id: string; name: string };

export default function AddProductPage() {
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    api<Category[]>("/api/products/categories", { auth: false })
      .then(setCategories)
      .catch(() => undefined);
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setLoading(true);
    try {
      await api("/api/products", { method: "POST", body: form });
      toast.success("Product submitted for approval.");
      event.currentTarget.reset();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not submit product.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardShell role="seller" title="Add Product">
      <form onSubmit={onSubmit} className="grid max-w-3xl gap-4 rounded-[24px] border border-line bg-paper-strong p-6">
        <input name="name" required placeholder="Product name" className="h-12 rounded-full border border-line px-4" />
        <select name="category" required className="h-12 rounded-full border border-line px-4">
          {(categories.length
            ? categories.map((category) => category.name)
            : ["Website Templates", "UI Kits", "Source Code", "Graphics", "Illustrations", "E-books", "Presentations"]
          ).map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
        <input name="shortDescription" required placeholder="Short description" className="h-12 rounded-full border border-line px-4" />
        <textarea name="description" required placeholder="Full description" className="min-h-32 rounded-2xl border border-line p-4" />
        <input name="thumbnailUrl" placeholder="Thumbnail image URL" className="h-12 rounded-full border border-line px-4" />
        <input name="thumbnail" type="file" accept="image/*" />
        <input name="previewImages" type="file" accept="image/*" multiple />
        <input name="productFile" type="file" required />
        <input name="price" type="number" required placeholder="Regular price" className="h-12 rounded-full border border-line px-4" />
        <input name="discountPrice" type="number" placeholder="Discount price" className="h-12 rounded-full border border-line px-4" />
        <input name="tags" placeholder="Tags, comma separated" className="h-12 rounded-full border border-line px-4" />
        <input name="fileType" required placeholder="File type" className="h-12 rounded-full border border-line px-4" />
        <input name="fileSize" required placeholder="File size" className="h-12 rounded-full border border-line px-4" />
        <button disabled={loading} className="h-12 rounded-full bg-copper text-white">
          {loading ? "Submitting..." : "Submit for approval"}
        </button>
      </form>
    </DashboardShell>
  );
}
