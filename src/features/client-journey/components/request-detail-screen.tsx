"use client";

import { useState } from "react";
import { useClientOnlyAccess } from "@/features/client-journey/hooks/use-client-only-access";
import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Header } from "@/components/ui/header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Textarea } from "@/components/ui/textarea";
import { Tag } from "@/components/ui/tag";
import { ClientShell } from "@/features/client-journey/components/client-shell";
import { ClientQueryState } from "@/features/client-journey/components/client-query-state";
import { MissionTimeline } from "@/features/client-journey/components/mission-timeline";
import {
  useMissionForRequest,
  useRequestDetailQuery,
} from "@/features/client-journey/hooks/use-client-requests";
import { useMissionClientActions } from "@/features/client-journey/hooks/use-mission-actions";
import { MISSION_STATUS } from "@/features/client-journey/lib/status";
import { apiFetch } from "@/lib/api/client";
import { RequestDetailVisual } from "@/features/client-journey/components/request-detail-visual";
import { QuoteCardsList } from "@/features/client-journey/components/quote-cards-list";
import { useQuotesQuery } from "@/features/client-journey/hooks/use-quotes";
import { usePaymentQuery } from "@/features/client-journey/hooks/use-payment";
import { isLaborPaymentSettled } from "@/features/client-journey/lib/labor-payment";

export function RequestDetailScreen({ requestId }: { requestId: string }) {
  const t = useTranslations("ClientJourney.requestDetail");
  const { canAccess, isSessionPending } = useClientOnlyAccess();
  const detailQ = useRequestDetailQuery(requestId, canAccess);
  const quotesQ = useQuotesQuery(requestId, canAccess);
  const missionQ = useMissionForRequest(requestId, canAccess);
  const quotesCount = quotesQ.data?.length ?? detailQ.data?.quotes_count ?? 0;
  const actions = useMissionClientActions(requestId);
  const [disputeReason, setDisputeReason] = useState("");

  const cancelM = useMutation({
    mutationFn: () =>
      apiFetch(`/api/v1/requests/${requestId}/cancel`, { method: "POST" }),
    onSuccess: () => void detailQ.refetch(),
  });

  const mission = missionQ.data;
  const paymentQ = usePaymentQuery(requestId, canAccess && Boolean(mission));
  const laborPaid = isLaborPaymentSettled(paymentQ.data);

  return (
    <ClientShell>
      <Header title={t("title")} subtitle={t("subtitle")} />
      <ClientQueryState
        isLoading={isSessionPending || detailQ.isLoading || missionQ.isLoading}
        isError={canAccess && detailQ.isError}
        onRetry={() => {
          void detailQ.refetch();
          void quotesQ.refetch();
          void missionQ.refetch();
        }}
      >
        {detailQ.data ? (
          <div className="mt-4 space-y-4">
            <Card className="space-y-4 p-4">
              <div className="flex gap-4">
                <RequestDetailVisual
                  photoFileId={detailQ.data.photo_file_ids?.[0] ?? null}
                  specialtyId={detailQ.data.specialty_id}
                />
                <div className="min-w-0 flex-1 space-y-2">
                  <Tag tone="trust">
                    {t(`status.${detailQ.data.status}`, {
                      default: detailQ.data.status,
                    })}
                  </Tag>
                  <p className="text-sm leading-relaxed text-ink-primary break-all whitespace-pre-wrap">
                    {detailQ.data.description}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <ButtonLink
                  href={`/demandes/${requestId}/devis`}
                  variant="secondary"
                  className="relative"
                >
                  {t("quotesCta")}
                  {quotesCount > 0 ? (
                    <Tag
                      tone="brand"
                      className="ml-2 inline-flex min-h-6 min-w-6 items-center justify-center px-2 text-xs"
                    >
                      {quotesCount}
                    </Tag>
                  ) : null}
                </ButtonLink>
                <ButtonLink
                  href={`/demandes/${requestId}/paiement`}
                  variant="secondary"
                >
                  {t("paymentCta")}
                </ButtonLink>
                {detailQ.data.status === "open" ||
                detailQ.data.status === "matching" ? (
                  <Button
                    type="button"
                    variant="danger"
                    loading={cancelM.isPending}
                    onClick={() => cancelM.mutateAsync()}
                  >
                    {t("cancel")}
                  </Button>
                ) : null}
              </div>
            </Card>
            {mission ? (
              <Card className="space-y-4 p-4 sm:p-5">
                {!laborPaid ? (
                  <div
                    className="rounded-[var(--radius-lg)] border border-warning/40 bg-warning-bg px-4 py-3"
                    role="status"
                  >
                    <p className="text-sm font-semibold text-ink-primary">
                      {t("laborPaymentRequiredTitle")}
                    </p>
                    <p className="mt-1 text-sm text-muted">
                      {t("laborPaymentRequiredBody")}
                    </p>
                    <ButtonLink
                      href={`/demandes/${requestId}/paiement`}
                      className="mt-3 w-full sm:w-auto"
                    >
                      {t("laborPaymentCta")}
                    </ButtonLink>
                  </div>
                ) : null}
                <h2 className="text-base font-bold text-ink-primary">
                  {t("timeline")}
                </h2>
                <MissionTimeline currentStatus={mission.status} />
                {mission.status === MISSION_STATUS.completed ? (
                  <Button
                    type="button"
                    fullWidth
                    loading={actions.confirmMission.isPending}
                    onClick={() => actions.confirmMission.mutateAsync(mission.id)}
                  >
                    {t("confirmWork")}
                  </Button>
                ) : null}
                {mission.status !== MISSION_STATUS.closed &&
                mission.status !== MISSION_STATUS.cancelled ? (
                  <div className="space-y-2 border-t border-hairline pt-4">
                    <p className="text-sm font-semibold text-ink-primary">
                      {t("reportProblem")}
                    </p>
                    <Textarea
                      label={t("reportProblem")}
                      id="dispute-reason"
                      value={disputeReason}
                      onChange={(e) => setDisputeReason(e.target.value)}
                      rows={4}
                    />
                    <Button
                      type="button"
                      variant="danger"
                      fullWidth
                      disabled={disputeReason.trim().length < 10}
                      loading={actions.openDispute.isPending}
                      onClick={() =>
                        actions.openDispute.mutateAsync({
                          mission_id: mission.id,
                          reason: disputeReason.trim(),
                        })
                      }
                    >
                      {t("submitDispute")}
                    </Button>
                  </div>
                ) : null}
              </Card>
            ) : null}
            <Card className="space-y-3 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold">
                  {mission ? t("quotesSectionAfterAccept") : t("quotesSectionTitle")}
                </h2>
                {quotesCount > 0 ? (
                  <Tag tone="brand">{t("quotesBadge", { count: quotesCount })}</Tag>
                ) : null}
              </div>
              <QuoteCardsList
                requestId={requestId}
                quotes={quotesQ.data ?? []}
                interactive={!mission}
              />
            </Card>
          </div>
        ) : null}
      </ClientQueryState>
    </ClientShell>
  );
}
