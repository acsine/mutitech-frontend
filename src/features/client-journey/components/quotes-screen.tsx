"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Header } from "@/components/ui/header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ClientShell } from "@/features/client-journey/components/client-shell";
import { ClientQueryState } from "@/features/client-journey/components/client-query-state";
import {
  useQuotesQuery,
  useQuoteActions,
} from "@/features/client-journey/hooks/use-quotes";
import { useClientOnlyAccess } from "@/features/client-journey/hooks/use-client-only-access";
import { computeQuoteSplit } from "@/lib/commission";

export function QuotesScreen({ requestId }: { requestId: string }) {
  const t = useTranslations("ClientJourney.quotes");
  const { canAccess, isSessionPending } = useClientOnlyAccess();
  const quotesQ = useQuotesQuery(requestId, canAccess);
  const { accept, refuse, negotiate } = useQuoteActions(requestId);
  const [message, setMessage] = useState("");

  return (
    <ClientShell>
      <Header title={t("title")} subtitle={t("subtitle")} />
      <ClientQueryState
        isLoading={isSessionPending || quotesQ.isLoading}
        isError={canAccess && quotesQ.isError}
        isEmpty={!quotesQ.data?.length}
        emptyTitle={t("empty")}
        onRetry={() => void quotesQ.refetch()}
      >
        <ul className="mt-4 space-y-3">
          {quotesQ.data?.map((quote) => {
            const split = computeQuoteSplit(quote.total_xaf);
            return (
              <li key={quote.id}>
                <Card className="space-y-2 p-4">
                  <p className="text-lg font-bold">
                    {t("total", { amount: quote.total_xaf })}
                  </p>
                  <p className="text-xs text-muted">
                    {t("breakdown", {
                      labor: quote.labor_xaf,
                      parts: quote.parts_xaf,
                      commission: split.commissionXaf,
                    })}
                  </p>
                  <p className="text-xs text-muted">
                    {t("delay", { hours: quote.delay_hours })}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      loading={accept.isPending && accept.variables === quote.id}
                      onClick={() => void accept.mutateAsync(quote.id)}
                    >
                      {t("accept")}
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      loading={refuse.isPending && refuse.variables === quote.id}
                      onClick={() => void refuse.mutateAsync(quote.id)}
                    >
                      {t("refuse")}
                    </Button>
                  </div>
                  <label className="text-sm font-semibold" htmlFor={`neg-${quote.id}`}>
                    {t("negotiateLabel")}
                  </label>
                  <Textarea
                    label={t("negotiateLabel")}
                    id={`neg-${quote.id}`}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={2}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    fullWidth
                    disabled={message.trim().length < 5}
                    loading={
                      negotiate.isPending &&
                      negotiate.variables?.quoteId === quote.id
                    }
                    onClick={() =>
                      void negotiate.mutateAsync({
                        quoteId: quote.id,
                        message: message.trim(),
                      })
                    }
                  >
                    {t("negotiate")}
                  </Button>
                </Card>
              </li>
            );
          })}
        </ul>
      </ClientQueryState>
    </ClientShell>
  );
}
