"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { isAdminRole } from "@/features/auth/lib/roles";
import { useSessionStore } from "@/features/auth/store/session";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";

/** Garde client : redirige les rôles non autorisés (complément du middleware). */
export function AdminGuard({
  children,
  principalOnly = false,
}: {
  children: ReactNode;
  principalOnly?: boolean;
}) {
  const t = useTranslations("Admin.guard");
  const router = useRouter();
  const user = useSessionStore((s) => s.user);
  const accessToken = useSessionStore((s) => s.accessToken);

  useEffect(() => {
    if (!user) return;
    if (!isAdminRole(user.role)) {
      router.replace("/accueil");
      return;
    }
    if (principalOnly && user.role !== "admin_principal") {
      router.replace("/admin");
    }
  }, [user, principalOnly, router]);

  if (!accessToken && !user) {
    return (
      <div className="space-y-3" aria-busy="true">
        <Skeleton className="h-10 w-full rounded-card" />
        <Skeleton className="h-40 w-full rounded-card" />
      </div>
    );
  }

  if (!user || !isAdminRole(user.role)) {
    return <EmptyState title={t("deniedTitle")} description={t("deniedDescription")} />;
  }

  if (principalOnly && user.role !== "admin_principal") {
    return (
      <EmptyState title={t("principalTitle")} description={t("principalDescription")} />
    );
  }

  return children;
}
