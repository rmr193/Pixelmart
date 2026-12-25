"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { toast } from "sonner";
import Swal from "sweetalert2";
import { authClient } from "@/lib/auth-client";

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z]).{6,}$/;

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", image: "", password: "" });
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!form.name || !form.email || !form.password) {
      toast.error("Name, email, and password are required.");
      return;
    }
    if (!PASSWORD_RULE.test(form.password)) {
      toast.error("Password must be at least 6 characters and include uppercase and lowercase letters.");
      return;
    }
    setLoading(true);
    const { error } = await authClient.signUp.email({
      name: form.name,
      email: form.email,
      password: form.password,
      image: form.image || undefined,
    });
    setLoading(false);
    if (error) {
      toast.error(error.message || "Could not create account.");
      return;
    }
    await Swal.fire({ icon: "success", title: "Account created", text: "You joined PixelMart as a buyer." });
    router.push("/dashboard/buyer");
  }

  async function google() {
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/dashboard/buyer",
    });
    if (error) {
      toast.error(error.message || "Google login is not configured yet.");
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="display text-4xl">Register</h1>
      <form onSubmit={onSubmit} className="mt-8 space-y-4 rounded-[28px] border border-line bg-paper-strong p-6">
        <input className="h-12 w-full rounded-full border border-line px-4" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input className="h-12 w-full rounded-full border border-line px-4" placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <input className="h-12 w-full rounded-full border border-line px-4" placeholder="Profile photo URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
        <input className="h-12 w-full rounded-full border border-line px-4" placeholder="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        <button disabled={loading} className="h-12 w-full rounded-full bg-copper text-white">
          {loading ? "Creating account..." : "Create account"}
        </button>
        <button type="button" onClick={google} className="h-12 w-full rounded-full border border-line">
          Continue with Google
        </button>
      </form>
      <p className="mt-4 text-sm">
        Already registered? <Link href="/login" className="text-copper">Login</Link>
      </p>
    </div>
  );
}
