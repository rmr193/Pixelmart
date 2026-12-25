"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { dashboardPath } from "@/lib/api";
import { readCart } from "@/lib/cart";

const links = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Explore Products" },
  { href: "/become-a-seller", label: "Become a Seller" },
  { href: "/recommend", label: "AI Finder" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [open, setOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const user = session?.user as
    | { name: string; role?: string; image?: string | null }
    | undefined;

  useEffect(() => {
    const sync = () => setCartCount(readCart().length);
    sync();
    window.addEventListener("pixelmart-cart", sync);
    return () => window.removeEventListener("pixelmart-cart", sync);
  }, []);

  async function logout() {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-forest text-sm font-semibold text-paper-strong">
            PM
          </span>
          <span className="display text-2xl">PixelMart</span>
        </Link>
        <nav className="hidden items-center gap-6 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm ${pathname === link.href ? "text-copper" : "text-ink"}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <Link href="/cart" className="relative rounded-full border border-line p-2">
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 ? (
              <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-copper text-[10px] text-white">
                {cartCount}
              </span>
            ) : null}
          </Link>
          {isPending ? (
            <span className="text-sm text-muted">Checking session...</span>
          ) : user ? (
            <>
              <Link
                href={dashboardPath(user.role)}
                className="rounded-full border border-line px-4 py-2 text-sm"
              >
                Dashboard
              </Link>
              <button
                onClick={logout}
                className="rounded-full bg-ink px-4 py-2 text-sm text-paper-strong"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm">
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-copper px-4 py-2 text-sm text-white"
              >
                Register
              </Link>
            </>
          )}
        </div>
        <button className="lg:hidden" onClick={() => setOpen((value) => !value)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open ? (
        <div className="space-y-3 border-t border-line px-4 py-4 lg:hidden">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="block" onClick={() => setOpen(false)}>
              {link.label}
            </Link>
          ))}
          <Link href="/cart" onClick={() => setOpen(false)}>
            Cart ({cartCount})
          </Link>
          {user ? (
            <>
              <Link href={dashboardPath(user.role)}>Dashboard</Link>
              <button onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              <Link href="/login">Login</Link>
              <Link href="/register">Register</Link>
            </>
          )}
        </div>
      ) : null}
    </header>
  );
}
