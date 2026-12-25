"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard-shell";
import { api } from "@/lib/api";

type Application = {
  _id: string;
  name: string;
  email: string;
  storeName: string;
  storeDescription: string;
  status: string;
};

export default function AdminSellersPage() {
  const [items, setItems] = useState<Application[]>([]);

  async function load() {
    setItems(await api<Application[]>("/api/admin/sellers"));
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <DashboardShell role="admin" title="Seller Applications">
      <div className="space-y-4">
        {items.map((item) => (
          <article key={item._id} className="rounded-[24px] border border-line bg-paper-strong p-5">
            <p className="font-semibold">{item.storeName}</p>
            <p className="text-sm text-muted">{item.name} · {item.email}</p>
            <p className="mt-2">{item.storeDescription}</p>
            <p className="mt-2 text-sm capitalize">{item.status}</p>
            {item.status === "pending" ? (
              <div className="mt-4 flex gap-3">
                <button
                  className="rounded-full bg-forest px-4 py-2 text-sm text-white"
                  onClick={async () => {
                    await api(`/api/admin/sellers/${item._id}`, {
                      method: "PATCH",
                      body: JSON.stringify({ status: "approved" }),
                    });
                    toast.success("Seller approved.");
                    load();
                  }}
                >
                  Approve
                </button>
                <button
                  className="rounded-full border border-line px-4 py-2 text-sm"
                  onClick={async () => {
                    await api(`/api/admin/sellers/${item._id}`, {
                      method: "PATCH",
                      body: JSON.stringify({ status: "rejected", reviewNote: "Application did not meet marketplace standards." }),
                    });
                    load();
                  }}
                >
                  Reject
                </button>
              </div>
            ) : null}
          </article>
        ))}
      </div>
    </DashboardShell>
  );
}
