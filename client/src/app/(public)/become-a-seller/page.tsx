"use client";

import { FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth-guard";
import { api } from "@/lib/api";

type Application = {
  status: string;
  storeName: string;
  reviewNote?: string;
};

export default function BecomeSellerPage() {
  const [application, setApplication] = useState<Application | null>(null);
  const [form, setForm] = useState({
    storeName: "",
    storeDescription: "",
    portfolioUrl: "",
    experience: "",
  });

  useEffect(() => {
    api<Application | null>("/api/sellers/application")
      .then(setApplication)
      .catch(() => undefined);
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      const result = await api<Application>("/api/sellers/apply", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setApplication(result);
      toast.success("Seller application submitted.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not submit application.");
    }
  }

  return (
    <AuthGuard>
      <div className="mx-auto max-w-2xl px-4 py-16">
        <h1 className="display text-5xl">Become a Seller</h1>
        <p className="mt-4 leading-8 text-muted">
          Apply with your studio details. An admin will approve or reject the request.
        </p>
        {application ? (
          <div className="mt-8 rounded-[28px] border border-line bg-paper-strong p-6">
            <p className="text-sm uppercase tracking-[0.18em] text-copper">Application status</p>
            <p className="display mt-2 text-3xl capitalize">{application.status}</p>
            {application.reviewNote ? <p className="mt-3 text-muted">{application.reviewNote}</p> : null}
          </div>
        ) : null}
        {application?.status !== "pending" && application?.status !== "approved" ? (
          <form onSubmit={onSubmit} className="mt-8 space-y-4 rounded-[28px] border border-line bg-paper-strong p-6">
            <input className="h-12 w-full rounded-full border border-line px-4" placeholder="Store name" value={form.storeName} onChange={(e) => setForm({ ...form, storeName: e.target.value })} required />
            <textarea className="min-h-32 w-full rounded-2xl border border-line p-4" placeholder="Store description" value={form.storeDescription} onChange={(e) => setForm({ ...form, storeDescription: e.target.value })} required />
            <input className="h-12 w-full rounded-full border border-line px-4" placeholder="Portfolio URL" value={form.portfolioUrl} onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })} />
            <input className="h-12 w-full rounded-full border border-line px-4" placeholder="Experience" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} />
            <button className="h-12 rounded-full bg-copper px-6 text-white">Submit application</button>
          </form>
        ) : null}
      </div>
    </AuthGuard>
  );
}
