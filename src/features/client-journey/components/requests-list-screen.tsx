"use client";

import { useMemo } from "react";
import { Link } from "@/navigation";
import { useTranslations } from "next-intl";
import { ChevronRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button-link";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tag, type TagTone } from "@/components/ui/tag";
import { ClientShell } from "@/features/client-journey/components/client-shell";
import { ClientQueryState } from "@/features/client-journey/components/client-query-state";
import { useClientOnlyAccess } from "@/features/client-journey/hooks/use-client-only-access";
import { useClientRequestsInfinite } from "@/features/client-journey/hooks/use-client-requests";
import { usePublicSpecialtiesQuery } from "@/lib/referential/use-public-specialties";
import type { RequestSummary } from "@/features/client-journey/api/parse";

function statusTone(status: string): TagTone {
  if (status === "quote_sent") return "brand";
  if (status === "open" || status === "matching") return "trust";
  if (status === "cancelled") return "error";
  return "neutral";
}

function formatRequestDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function RequestRowCard({
  item,
  specialtyLabel,
  t,
}: {
  item: RequestSummary;
  specialtyLabel: string;
  t: ReturnType<typeof useTranslations<"ClientJourney.requests">>;
}) {
  return (
    <Link
      href={`/demandes/${item.id}`}
      className="group block rounded-[var(--radius-xl)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-trust"
    >
      <Card className="p-4 transition-colors group-hover:border-brand group-hover:bg-canvas sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Tag tone={statusTone(item.status)}>
                {t(`status.${item.status}`, { default: item.status })}
              </Tag>
              {item.quotes_count > 0 ? (
                <Tag tone="brand">{t("quotesBadge", { count: item.quotes_count })}</Tag>
              ) : null}
              <span className="text-xs text-muted lg:hidden">{item.tracking_code}</span>
            </div>
            <p className="line-clamp-2 break-all text-base font-semibold leading-snug text-ink-primary">
              {item.description}
            </p>
            <p className="text-sm text-muted">
              {specialtyLabel}
              <span aria-hidden> · </span>
              <time dateTime={item.created_at}>
                {formatRequestDate(item.created_at)}
              </time>
            </p>
          </div>
          <ChevronRight
            className="mt-1 size-5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand-strong"
            aria-hidden
          />
        </div>
      </Card>
    </Link>
  );
}

export function RequestsListScreen() {
  const t = useTranslations("ClientJourney.requests");
  const { canAccess, isSessionPending } = useClientOnlyAccess();
  const listQ = useClientRequestsInfinite(canAccess);
  const specialtiesQ = usePublicSpecialtiesQuery();
  const items = listQ.data?.pages.flatMap((p) => p.items) ?? [];

  const specialtyMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of specialtiesQ.data ?? []) {
      map.set(s.id, s.label);
      map.set(s.code, s.label);
    }
    return map;
  }, [specialtiesQ.data]);

  const labelForSpecialty = (id: string) => specialtyMap.get(id) ?? id;

  return (
    <ClientShell>
      <div className="mx-auto w-full max-w-5xl px-1 sm:px-0">
        <div className="flex flex-col gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-ink-primary">{t("title")}</h1>
            <p className="mt-1 text-sm leading-relaxed text-muted">{t("subtitle")}</p>
          </div>
          <ButtonLink
            href="/declarer"
            className="w-full shrink-0 sm:w-auto sm:min-w-[11rem]"
          >
            {t("newRequest")}
          </ButtonLink>
        </div>

        <div className="mt-6 space-y-4">
          <ClientQueryState
            isLoading={isSessionPending || listQ.isLoading}
            isError={canAccess && listQ.isError}
            isEmpty={!items.length}
            emptyTitle={t("empty")}
            emptyDescription={t("emptyHint")}
            onRetry={() => listQ.refetch()}
          >
            {/* Mobile + tablette : cartes */}
            <ul className="flex flex-col gap-3 lg:hidden">
              {items.map((item) => (
                <li key={item.id}>
                  <RequestRowCard
                    item={item}
                    specialtyLabel={labelForSpecialty(item.specialty_id)}
                    t={t}
                  />
                </li>
              ))}
            </ul>

            {/* Bureau : tableau lisible */}
            <Card className="hidden overflow-hidden p-0 lg:block">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[44rem] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-hairline bg-canvas text-xs font-semibold uppercase tracking-wide text-muted">
                      <th scope="col" className="px-5 py-3 font-semibold">
                        {t("colDescription")}
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        {t("colReference")}
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        {t("colSpecialty")}
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        {t("colStatus")}
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        {t("colQuotes")}
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        {t("colDate")}
                      </th>
                      <th scope="col" className="px-4 py-3 text-right font-semibold">
                        <span className="sr-only">{t("colAction")}</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr
                        key={item.id}
                        className="border-b border-hairline last:border-b-0 hover:bg-canvas/80"
                      >
                        <td className="max-w-xs px-5 py-4">
                          <Link
                            href={`/demandes/${item.id}`}
                            className="line-clamp-2 break-all font-medium leading-snug text-ink-primary hover:text-brand-strong"
                          >
                            {item.description}
                          </Link>
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 font-mono text-xs text-ink-secondary">
                          {item.tracking_code}
                        </td>
                        <td className="px-4 py-4 text-ink-secondary">
                          {labelForSpecialty(item.specialty_id)}
                        </td>
                        <td className="px-4 py-4">
                          <Tag tone={statusTone(item.status)}>
                            {t(`status.${item.status}`, { default: item.status })}
                          </Tag>
                        </td>
                        <td className="px-4 py-4">
                          {item.quotes_count > 0 ? (
                            <Tag tone="brand">
                              {t("quotesBadge", { count: item.quotes_count })}
                            </Tag>
                          ) : (
                            <span className="text-muted">—</span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-muted">
                          <time dateTime={item.created_at}>
                            {formatRequestDate(item.created_at)}
                          </time>
                        </td>
                        <td className="px-4 py-4 text-right">
                          <ButtonLink
                            href={`/demandes/${item.id}`}
                            variant="secondary"
                            className="min-h-9 px-3 text-xs"
                          >
                            {t("viewDetail")}
                            <ChevronRight className="size-4" aria-hidden />
                          </ButtonLink>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </ClientQueryState>

          {listQ.hasNextPage ? (
            <Button
              variant="secondary"
              className="w-full sm:mx-auto sm:max-w-xs"
              loading={listQ.isFetchingNextPage}
              onClick={() => void listQ.fetchNextPage()}
            >
              {t("loadMore")}
            </Button>
          ) : null}
        </div>
      </div>
    </ClientShell>
  );
}
