"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { AuthGuard } from "./auth-guard";

const menus = {
  buyer: [
    ["Overview", "/dashboard/buyer"],
    ["My Purchases", "/dashboard/buyer/purchases"],
    ["My Reviews", "/dashboard/buyer/reviews"],
    ["Wishlist", "/dashboard/buyer/wishlist"],
    ["Profile", "/dashboard/buyer/profile"],
  ],
  seller: [
    ["Overview", "/dashboard/seller"],
    ["Add Product", "/dashboard/seller/products/add"],
    ["My Products", "/dashboard/seller/products"],
    ["Sales", "/dashboard/seller/sales"],
    ["Earnings", "/dashboard/seller/earnings"],
    ["Reviews", "/dashboard/seller/reviews"],
    ["Profile", "/dashboard/seller/profile"],
  ],
  admin: [
    ["Overview", "/dashboard/admin"],
    ["Users", "/dashboard/admin/users"],
    ["Seller Applications", "/dashboard/admin/sellers"],
    ["Products", "/dashboard/admin/products"],
    ["Orders", "/dashboard/admin/orders"],
    ["Payments", "/dashboard/admin/payments"],
    ["Reviews", "/dashboard/admin/reviews"],
  ],
} as const;

export function DashboardShell({
  role,
  title,
  children,
}: {
  role: "buyer" | "seller" | "admin";
  title: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const [open, setOpen] = useState(false);

  const nav = (
    <nav className="mt-8 space-y-2">
      {menus[role].map(([label, href]) => (
        <Link
          key={href}
          href={href}
          onClick={() => setOpen(false)}
          className={`block rounded-2xl px-4 py-3 text-sm ${pathname === href ? "bg-copper" : "hover:bg-white/10"}`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );

  return (
    <AuthGuard roles={role === "buyer" ? ["buyer", "seller", "admin"] : [role]}>
      <div className="min-h-screen bg-paper lg:grid lg:grid-cols-[260px_1fr]">
        <aside className="border-b border-line bg-forest p-6 text-paper-strong lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between">
            <Link href="/" className="display text-3xl">
              PixelMart
            </Link>
            <button className="lg:hidden" onClick={() => setOpen((value) => !value)} aria-label="Toggle dashboard menu">
              {open ? <X /> : <Menu />}
            </button>
          </div>
          <div className={`${open ? "block" : "hidden"} lg:block`}>{nav}</div>
        </aside>
        <div>
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-6 py-5">
            <div>
              <p className="text-sm uppercase tracking-[0.18em] text-copper">{role} dashboard</p>
              <h1 className="display text-3xl">{title}</h1>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="font-medium">{user?.name}</p>
                <p className="text-xs text-muted">{user?.email}</p>
              </div>
              <button
                onClick={async () => {
                  await authClient.signOut();
                  router.push("/");
                }}
                className="rounded-full border border-line px-4 py-2 text-sm"
              >
                Logout
              </button>
            </div>
          </header>
          <div className="p-6">{children}</div>
        </div>
      </div>
    </AuthGuard>
  );
}
