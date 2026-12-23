"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Spinner } from "@/components/ui";
import type { Role } from "@/lib/types";

export function RequireAuth({ children, roles }: { children: ReactNode; roles?: Role[] }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      const pathname = typeof window !== "undefined" ? window.location.pathname : "";
      const next = pathname && pathname !== "/login" ? `?next=${encodeURIComponent(pathname)}` : "";
      router.replace(`/login${next}`);
      return;
    }

    if (user.status === "blocked") {
      logout().finally(() => router.replace("/login"));
      return;
    }

    if (roles && !roles.includes(user.role)) {
      router.replace("/dashboard");
    }
  }, [loading, user, roles, router, logout]);

  if (loading || !user || user.status === "blocked" || (roles && !roles.includes(user.role))) {
    return <Spinner />;
  }

  return <>{children}</>;
}
