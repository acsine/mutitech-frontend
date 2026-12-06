"use client";

import Link from "next/link";
import { ButtonLink } from "@/components/ui/button-link";
import { useTranslations } from "next-intl";
import { Header } from "@/components/ui/header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";
import { ClientShell } from "@/features/client-journey/components/client-shell";
import { ClientQueryState } from "@/features/client-journey/components/client-query-state";
import { useClientOnlyAccess } from "@/features/client-journey/hooks/use-client-only-access";
import { useClientRequestsInfinite } from "@/features/client-journey/hooks/use-client-requests";

export function RequestsListScreen() {
  const t = useTranslations("ClientJourney.requests");
  const { canAccess, isSessionPending } = useClientOnlyAccess();
  const listQ = useClientRequestsInfinite(canAccess);
  const items = listQ.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <ClientShell>
      <Header title={t("title")} subtitle={t("subtitle")} />
      <div className="mt-4 space-y-3">
        <ButtonLink href="/declarer" fullWidth>
          {t("newRequest")}
        </ButtonLink>
        <ClientQueryState
          isLoading={isSessionPending || listQ.isLoading}
          isError={canAccess && listQ.isError}
          isEmpty={!items.length}
          emptyTitle={t("empty")}
          emptyDescription={t("emptyHint")}
          onRetry={() => void listQ.refetch()}
        >
          <ul className="flex flex-col gap-2">
            {items.map((item) => (
              <li key={item.id}>
                <Link href={`/demandes/${item.id}`}>
                  <Card className="space-y-2 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <Tag tone="neutral">
                        {t(`status.${item.status}`, { default: item.status })}
                      </Tag>
                      <span className="text-xs text-muted">{item.tracking_code}</span>
                    </div>
                    <p className="line-clamp-2 text-sm text-ink-primary">
                      {item.description}
                    </p>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        </ClientQueryState>
        {listQ.hasNextPage ? (
          <Button
            variant="secondary"
            fullWidth
            loading={listQ.isFetchingNextPage}
            onClick={() => void listQ.fetchNextPage()}
          >
            {t("loadMore")}
          </Button>
        ) : null}
      </div>
    </ClientShell>
  );
}
