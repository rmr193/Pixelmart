import Link from "next/link";
import { PublicShell } from "@/components/public-shell";

export default function UnauthorizedPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="display text-5xl">Unauthorized</h1>
        <p className="mt-4 text-muted">You do not have access to this page.</p>
        <Link href="/" className="mt-8 inline-flex h-12 items-center rounded-full bg-copper px-6 text-white">
          Back home
        </Link>
      </div>
    </PublicShell>
  );
}
