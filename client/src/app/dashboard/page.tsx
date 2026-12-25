"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { dashboardPath } from "@/lib/api";

export default function DashboardIndexPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;
    if (!session) {
      router.replace("/login?callbackUrl=/dashboard");
      return;
    }
    router.replace(dashboardPath((session.user as { role?: string }).role));
  }, [isPending, session, router]);

  return <p className="grid min-h-screen place-items-center text-muted">Opening your dashboard...</p>;
}
