"use client";

import { useTranslations } from "next-intl";
import { Header } from "@/components/ui/header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Tag } from "@/components/ui/tag";
import { TechnicianQueryState } from "./technician-query-state";
import { useMissionsInfiniteQuery } from "@/features/technician-workspace/hooks/use-missions";

export function MissionsListScreen() {
  const t = useTranslations("Technician.missions");
  const query = useMissionsInfiniteQuery();
  const items = query.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <div className="flex flex-col gap-4">
      <Header title={t("title")} subtitle={t("subtitle")} />
      <TechnicianQueryState
        isLoading={query.isLoading}
        isError={query.isError}
        errorMessage={query.error instanceof Error ? query.error.message : undefined}
        onRetry={() => void query.refetch()}
        isEmpty={items.length === 0}
        emptyTitle={t("emptyTitle")}
        emptyDescription={t("emptyBody")}
      >
        <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2 xl:grid-cols-3">
          {items.map((mission) => (
            <li key={mission.id}>
              <Card className="flex flex-col gap-2 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold">
                    {t("missionLabel", { id: mission.id.slice(0, 8) })}
                  </p>
                  <Tag tone="brand">{mission.status}</Tag>
                </div>
                <ButtonLink
                  href={`/technicien/missions/${mission.id}`}
                  variant="secondary"
                  fullWidth
                >
                  {t("open")}
                </ButtonLink>
              </Card>
            </li>
          ))}
        </ul>
        {query.hasNextPage ? (
          <Button
            type="button"
            variant="ghost"
            fullWidth
            loading={query.isFetchingNextPage}
            onClick={() => void query.fetchNextPage()}
          >
            {t("loadMore")}
          </Button>
        ) : null}
      </TechnicianQueryState>
    </div>
  );
}
