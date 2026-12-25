"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard-shell";
import { api, formatPrice } from "@/lib/api";
import type { Product } from "@/lib/types";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);

  async function load() {
    const data = await api<{ items: Product[] }>("/api/admin/products?limit=50");
    setProducts(data.items);
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <DashboardShell role="admin" title="Product Management">
      <div className="overflow-x-auto rounded-[24px] border border-line bg-paper-strong">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line">
              {["Name", "Seller", "Category", "Price", "Status", "Submitted", "Actions"].map((heading) => (
                <th key={heading} className="px-4 py-3">{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product._id} className="border-b border-line/70">
                <td className="px-4 py-3">{product.name}</td>
                <td className="px-4 py-3">{product.sellerName}</td>
                <td className="px-4 py-3">{product.category}</td>
                <td className="px-4 py-3">{formatPrice(product.price)}</td>
                <td className="px-4 py-3">{product.status}</td>
                <td className="px-4 py-3">{new Date(product.createdAt).toLocaleDateString()}</td>
                <td className="space-x-2 px-4 py-3">
                  <button className="text-copper" onClick={async () => { await api(`/api/admin/products/${product._id}`, { method: "PATCH", body: JSON.stringify({ status: "approved" }) }); load(); }}>Approve</button>
                  <button className="text-copper" onClick={async () => {
                    const reason = prompt("Rejection reason");
                    if (!reason) return;
                    await api(`/api/admin/products/${product._id}`, { method: "PATCH", body: JSON.stringify({ status: "rejected", rejectionReason: reason }) });
                    load();
                  }}>Reject</button>
                  <button className="text-copper" onClick={async () => { await api(`/api/admin/products/${product._id}`, { method: "PATCH", body: JSON.stringify({ status: "archived" }) }); load(); }}>Archive</button>
                  <button className="text-copper" onClick={async () => { await api(`/api/admin/products/${product._id}`, { method: "DELETE" }); toast.success("Deleted"); load(); }}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
