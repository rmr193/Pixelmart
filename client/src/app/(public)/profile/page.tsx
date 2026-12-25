"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { dashboardPath } from "@/lib/api";

export default function ProfileRedirectPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;
    if (!session) {
      router.replace("/login?callbackUrl=/profile");
      return;
    }
    const role = (session.user as { role?: string }).role;
    router.replace(`${dashboardPath(role)}/profile`);
  }, [isPending, session, router]);

  return <p className="py-20 text-center text-muted">Opening profile...</p>;
}
