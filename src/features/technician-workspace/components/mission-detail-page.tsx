"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { MissionDetailScreen } from "./mission-detail-screen";
import { useMissionsInfiniteQuery } from "@/features/technician-workspace/hooks/use-missions";

export function MissionDetailPage({ missionId }: { missionId: string }) {
  const t = useTranslations("Technician.missionDetail");
  const query = useMissionsInfiniteQuery();
  const mission = useMemo(() => {
    const pages = query.data?.pages ?? [];
    return pages.flatMap((p) => p.items).find((m) => m.id === missionId);
  }, [missionId, query.data]);

  if (query.isLoading) {
    return <Skeleton className="h-40 w-full rounded-card" />;
  }
  if (query.isError) {
    return (
      <ErrorState
        title={t("errorTitle")}
        message={query.error instanceof Error ? query.error.message : t("errorBody")}
        onRetry={() => void query.refetch()}
      />
    );
  }
  if (!mission) {
    return (
      <ErrorState
        title={t("notFoundTitle")}
        message={t("notFoundBody")}
        onRetry={() => void query.refetch()}
      />
    );
  }
  return <MissionDetailScreen mission={mission} />;
}
