"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tag } from "@/components/ui/tag";
import { useQuoteActions } from "@/features/client-journey/hooks/use-quotes";
import { QuotePayinFeeHint } from "@/features/client-journey/components/quote-payin-fee-hint";
import type { QuoteResponse } from "@/features/client-journey/api/parse";

type QuoteCardsListProps = {
  requestId: string;
  quotes: QuoteResponse[];
  /** Affiche accepter / refuser / négocier (client). */
  interactive?: boolean;
};

function formatValidUntil(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

/** Cartes de devis réutilisables (détail demande ou page dédiée). */
export function QuoteCardsList({
  requestId,
  quotes,
  interactive = true,
}: QuoteCardsListProps) {
  const t = useTranslations("ClientJourney.quotes");
  const { accept, refuse, negotiate } = useQuoteActions(requestId);
  const [message, setMessage] = useState("");

  if (!quotes.length) {
    return <p className="text-sm text-muted">{t("empty")}</p>;
  }

  return (
    <ul className="space-y-4">
      {quotes.map((quote) => {
        const breakdown = quote.parts_breakdown ?? [];
        const hasMessage = Boolean(quote.technician_message?.trim());

        return (
          <li key={quote.id}>
            <Card className="space-y-4 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-lg font-bold text-ink-primary">
                    {t("total", { amount: quote.total_xaf.toLocaleString("fr-FR") })}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {t("validUntil", { date: formatValidUntil(quote.valid_until) })}
                  </p>
                </div>
                <Tag tone="neutral">
                  {t(`status.${quote.status}`, { default: quote.status })}
                </Tag>
              </div>

              {hasMessage ? (
                <section className="rounded-[var(--radius-lg)] border border-hairline bg-canvas px-4 py-3">
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-muted">
                    {t("technicianProposal")}
                  </h4>
                  <p className="mt-2 whitespace-pre-wrap break-all text-sm leading-relaxed text-ink-primary">
                    {quote.technician_message}
                  </p>
                </section>
              ) : null}

              <div className="space-y-2 text-sm">
                <p className="font-semibold text-ink-primary">{t("pricingTitle")}</p>
                <ul className="space-y-1 text-ink-secondary">
                  <li className="flex justify-between gap-4">
                    <span>{t("lineLabor")}</span>
                    <span className="font-medium text-ink-primary">
                      {quote.labor_xaf.toLocaleString("fr-FR")} XAF
                      {quote.travel_included !== false ? (
                        <span className="ml-1 text-xs font-normal text-muted">
                          ({t("travelIncludedBadge")})
                        </span>
                      ) : null}
                    </span>
                  </li>
                  {breakdown.length > 0 ? (
                    <>
                      {breakdown.map((line) => (
                        <li
                          key={`${quote.id}-${line.label}`}
                          className="flex justify-between gap-4 pl-2"
                        >
                          <span className="text-muted">{line.label}</span>
                          <span className="font-medium text-ink-primary">
                            {line.amount_xaf.toLocaleString("fr-FR")} XAF
                          </span>
                        </li>
                      ))}
                      <li className="flex justify-between gap-4 border-t border-hairline pt-1">
                        <span>{t("linePartsTotal")}</span>
                        <span className="font-medium">
                          {quote.parts_xaf.toLocaleString("fr-FR")} XAF
                        </span>
                      </li>
                    </>
                  ) : quote.parts_xaf > 0 ? (
                    <li className="flex justify-between gap-4">
                      <span>{t("lineParts")}</span>
                      <span className="font-medium">
                        {quote.parts_xaf.toLocaleString("fr-FR")} XAF
                      </span>
                    </li>
                  ) : null}
                </ul>
                <p className="text-xs text-muted">
                  {t("breakdown", {
                    labor: quote.labor_xaf,
                    parts: quote.parts_xaf,
                  })}
                </p>
                <QuotePayinFeeHint laborXaf={quote.labor_xaf} worstCaseCm />
              </div>

              <dl className="grid gap-2 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-muted">{t("delay")}</dt>
                  <dd className="font-semibold text-ink-primary">
                    {quote.delay_hours} h
                  </dd>
                </div>
                {quote.warranty_days != null && quote.warranty_days > 0 ? (
                  <div>
                    <dt className="text-muted">{t("warranty")}</dt>
                    <dd className="font-semibold text-ink-primary">
                      {t("warrantyDays", { days: quote.warranty_days })}
                    </dd>
                  </div>
                ) : null}
              </dl>

              {interactive ? (
                <>
                  <div className="flex flex-wrap gap-2 border-t border-hairline pt-4">
                    <Button
                      type="button"
                      loading={accept.isPending && accept.variables === quote.id}
                      onClick={() => accept.mutateAsync(quote.id)}
                    >
                      {t("accept")}
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      loading={refuse.isPending && refuse.variables === quote.id}
                      onClick={() => refuse.mutateAsync(quote.id)}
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
                      negotiate.isPending && negotiate.variables?.quoteId === quote.id
                    }
                    onClick={() =>
                      negotiate.mutateAsync({
                        quoteId: quote.id,
                        message: message.trim(),
                      })
                    }
                  >
                    {t("negotiate")}
                  </Button>
                </>
              ) : null}
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
