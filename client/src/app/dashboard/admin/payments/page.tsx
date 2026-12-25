"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { api, formatPrice } from "@/lib/api";

type Payment = {
  transactionId: string;
  orderId: string;
  buyer: string;
  gateway: string;
  amount: number;
  paymentStatus: string;
  validationDate?: string;
};

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    api<Payment[]>(`/api/admin/payments?${params.toString()}`).then(setPayments);
  }, [search, status]);

  return (
    <DashboardShell role="admin" title="Payment Management">
      <div className="mb-4 flex gap-3">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search transaction ID" className="h-11 rounded-full border border-line px-4" />
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-11 rounded-full border border-line px-4">
          <option value="">All statuses</option>
          <option>pending</option>
          <option>paid</option>
          <option>failed</option>
          <option>cancelled</option>
        </select>
      </div>
      <div className="overflow-x-auto rounded-[24px] border border-line bg-paper-strong">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line">
              {["Transaction", "Order", "Buyer", "Gateway", "Amount", "Status", "Validated"].map((heading) => (
                <th key={heading} className="px-4 py-3">{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {payments.map((payment) => (
              <tr key={`${payment.orderId}-${payment.transactionId}`} className="border-b border-line/70">
                <td className="px-4 py-3">{payment.transactionId || "—"}</td>
                <td className="px-4 py-3">{payment.orderId}</td>
                <td className="px-4 py-3">{payment.buyer}</td>
                <td className="px-4 py-3">{payment.gateway}</td>
                <td className="px-4 py-3">{formatPrice(payment.amount)}</td>
                <td className="px-4 py-3">{payment.paymentStatus}</td>
                <td className="px-4 py-3">{payment.validationDate ? new Date(payment.validationDate).toLocaleString() : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
