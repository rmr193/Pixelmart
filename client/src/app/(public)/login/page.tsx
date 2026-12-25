"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { toast } from "sonner";
import Swal from "sweetalert2";
import { authClient } from "@/lib/auth-client";
import { dashboardPath } from "@/lib/api";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    const { data, error } = await authClient.signIn.email({ email, password });
    setLoading(false);
    if (error) {
      toast.error(error.message || "Could not sign in.");
      return;
    }
    await Swal.fire({ icon: "success", title: "Welcome back", timer: 1200, showConfirmButton: false });
    const role = (data?.user as { role?: string } | undefined)?.role;
    router.push(params.get("callbackUrl") || dashboardPath(role));
  }

  async function google() {
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: params.get("callbackUrl") || "/",
    });
    if (error) {
      toast.error(error.message || "Google login is not configured yet.");
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="display text-4xl">Login</h1>
      <form onSubmit={onSubmit} className="mt-8 space-y-4 rounded-[28px] border border-line bg-paper-strong p-6">
        <input className="h-12 w-full rounded-full border border-line px-4" placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input className="h-12 w-full rounded-full border border-line px-4" placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button disabled={loading} className="h-12 w-full rounded-full bg-copper text-white">
          {loading ? "Signing in..." : "Login"}
        </button>
        <button type="button" onClick={google} className="h-12 w-full rounded-full border border-line">
          Continue with Google
        </button>
      </form>
      <p className="mt-4 text-sm">
        New here? <Link href="/register" className="text-copper">Register</Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
