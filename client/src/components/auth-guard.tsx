"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { dashboardPath } from "@/lib/api";

export function AuthGuard({
  children,
  roles,
}: {
  children: React.ReactNode;
  roles?: Array<"admin" | "seller" | "buyer">;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as
    | { role?: "admin" | "seller" | "buyer"; status?: string }
    | undefined;

  useEffect(() => {
    if (isPending) return;
    let cancelled = false;

    async function confirmSession() {
      const { data } = await authClient.getSession();
      if (cancelled) return;
      const confirmed = data?.user as
        | { role?: "admin" | "seller" | "buyer"; status?: string }
        | undefined;
      if (!data) {
        router.replace(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
        return;
      }
      if (confirmed?.status === "blocked") {
        router.replace("/unauthorized");
        return;
      }
      if (roles && confirmed?.role && !roles.includes(confirmed.role)) {
        router.replace("/unauthorized");
      }
    }

    confirmSession();
    return () => {
      cancelled = true;
    };
  }, [isPending, session, roles, router, pathname]);

  if (isPending || !session) {
    return (
      <div className="grid min-h-[50vh] place-items-center text-muted">
        Restoring your session...
      </div>
    );
  }

  if (roles && user?.role && !roles.includes(user.role)) {
    return (
      <div className="grid min-h-[50vh] place-items-center">
        Redirecting to {dashboardPath(user.role)}...
      </div>
    );
  }

  return <>{children}</>;
}
