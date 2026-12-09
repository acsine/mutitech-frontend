"use client";

import { useTranslations } from "next-intl";
import { Header } from "@/components/ui/header";
import { ClientShell } from "@/features/client-journey/components/client-shell";
import { ClientQueryState } from "@/features/client-journey/components/client-query-state";
import { Card } from "@/components/ui/card";
import { QuoteCardsList } from "@/features/client-journey/components/quote-cards-list";
import { MissionTimeline } from "@/features/client-journey/components/mission-timeline";
import { useMissionForRequest } from "@/features/client-journey/hooks/use-client-requests";
import { useQuotesQuery } from "@/features/client-journey/hooks/use-quotes";
import { useClientOnlyAccess } from "@/features/client-journey/hooks/use-client-only-access";

export function QuotesScreen({ requestId }: { requestId: string }) {
  const t = useTranslations("ClientJourney.quotes");
  const tDetail = useTranslations("ClientJourney.requestDetail");
  const { canAccess, isSessionPending } = useClientOnlyAccess();
  const quotesQ = useQuotesQuery(requestId, canAccess);
  const missionQ = useMissionForRequest(requestId, canAccess);
  const mission = missionQ.data;

  return (
    <ClientShell>
      <Header title={t("title")} subtitle={t("subtitle")} />
      <ClientQueryState
        isLoading={isSessionPending || quotesQ.isLoading || missionQ.isLoading}
        isError={canAccess && quotesQ.isError}
        isEmpty={!quotesQ.data?.length && !mission}
        emptyTitle={t("empty")}
        onRetry={() => {
          void quotesQ.refetch();
          void missionQ.refetch();
        }}
      >
        <div className="mt-4 space-y-4">
          {mission ? (
            <Card className="space-y-3 p-4">
              <h2 className="text-base font-bold text-ink-primary">{tDetail("timeline")}</h2>
              <MissionTimeline currentStatus={mission.status} />
            </Card>
          ) : null}
          <QuoteCardsList
            requestId={requestId}
            quotes={quotesQ.data ?? []}
            interactive={!mission}
          />
        </div>
      </ClientQueryState>
    </ClientShell>
  );
}
