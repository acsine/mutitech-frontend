"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { useTechnicianProfileQuery } from "@/features/technician-workspace/hooks/use-technician-profile";
import { canAccessTechnicianWorkspaceRoute } from "@/features/technician-workspace/lib/status";

/** Redirige vers le statut dossier si le technicien n’est pas validé (refus, attente, etc.). */
export function TechnicianWorkspaceGate({ children }: { children: ReactNode }) {
  const t = useTranslations("Technician.workspaceGate");
  const router = useRouter();
  const pathname = usePathname();
  const profileQ = useTechnicianProfileQuery();

  const status = profileQ.data?.status;
  const allowed =
    profileQ.isLoading ||
    profileQ.isError ||
    !status ||
    canAccessTechnicianWorkspaceRoute(pathname, status);

  useEffect(() => {
    if (profileQ.isLoading || !status) return;
    if (!canAccessTechnicianWorkspaceRoute(pathname, status)) {
      router.replace("/technicien/statut");
    }
  }, [pathname, profileQ.isLoading, router, status]);

  if (profileQ.isLoading && !profileQ.data) {
    return (
      <div className="space-y-3" aria-busy="true">
        <Skeleton className="h-10 w-full rounded-card" />
        <Skeleton className="h-40 w-full rounded-card" />
      </div>
    );
  }

  if (!allowed) {
    return (
      <p className="text-sm text-muted" role="status">
        {t("redirecting")}
      </p>
    );
  }

  return children;
}