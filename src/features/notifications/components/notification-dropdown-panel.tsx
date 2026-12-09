"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Tag } from "@/components/ui/tag";
import { Link } from "@/navigation";
import type { NotificationItem } from "@/features/notifications/api/parse";
import {
  useMarkAllNotificationsReadMutation,
  useNotificationsInfinite,
} from "@/features/notifications/hooks/use-notifications";

function formatRelative(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" });
}

/** Liste compacte dans le panneau déroulant de la cloche. */
export function NotificationDropdownPanel({
  enabled,
  onSelect,
}: {
  enabled: boolean;
  onSelect: (item: NotificationItem) => void;
}) {
  const t = useTranslations("Notifications");
  const listQ = useNotificationsInfinite(enabled);
  const markAll = useMarkAllNotificationsReadMutation();

  const items = useMemo(
    () => listQ.data?.pages.flatMap((p) => p.items) ?? [],
    [listQ.data],
  );

  const unreadOnPage = useMemo(
    () => items.filter((n) => !n.read_at).length,
    [items],
  );

  return (
    <div className="flex max-h-[min(70dvh,28rem)] flex-col">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-hairline px-3 py-2.5">
        <p className="text-sm font-bold text-ink-primary">{t("dropdownTitle")}</p>
        <Button
          type="button"
          variant="ghost"
          className="min-h-9 px-2 text-xs"
          loading={markAll.isPending}
          disabled={markAll.isPending || unreadOnPage === 0}
          onClick={() => void markAll.mutateAsync()}
        >
          {t("markAllRead")}
        </Button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain scrollbar-subtle">
        {listQ.isLoading ? (
          <ul className="space-y-2 p-3" aria-hidden>
            {Array.from({ length: 4 }).map((_, i) => (
              <li key={i}>
                <Skeleton className="h-16 w-full rounded-[var(--radius-md)]" />
              </li>
            ))}
          </ul>
        ) : listQ.isError ? (
          <div className="p-4">
            <p className="text-sm text-error">{t("error")}</p>
            <Button
              type="button"
              variant="secondary"
              className="mt-2 w-full"
              onClick={() => void listQ.refetch()}
            >
              {t("retry")}
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="p-4">
            <EmptyState title={t("emptyTitle")} description={t("emptyBody")} />
          </div>
        ) : (
          <ul className="divide-y divide-hairline" aria-label={t("dropdownTitle")}>
            {items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className="flex w-full min-h-11 flex-col gap-1 px-3 py-3 text-left transition-colors hover:bg-brand-surface focus-visible:bg-brand-surface focus-visible:outline-none"
                  onClick={() => onSelect(item)}
                >
                  <div className="flex items-start gap-2">
                    <p className="flex-1 text-sm font-semibold leading-snug text-ink-primary">
                      {item.title}
                    </p>
                    {!item.read_at ? (
                      <span className="mt-1 size-2 shrink-0 rounded-full bg-brand-strong" aria-hidden />
                    ) : null}
                  </div>
                  <p className="line-clamp-2 text-xs leading-relaxed text-muted">{item.body}</p>
                  <div className="flex items-center gap-2">
                    <time className="text-[11px] text-muted" dateTime={item.created_at}>
                      {formatRelative(item.created_at)}
                    </time>
                    {!item.read_at ? (
                      <Tag tone="trust" className="!text-[10px]">
                        {t("unread")}
                      </Tag>
                    ) : null}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}

        {listQ.hasNextPage ? (
          <div className="border-t border-hairline p-2">
            <Button
              type="button"
              variant="secondary"
              fullWidth
              className="min-h-10 text-xs"
              loading={listQ.isFetchingNextPage}
              disabled={listQ.isFetchingNextPage}
              onClick={() => void listQ.fetchNextPage()}
            >
              {t("loadMore")}
            </Button>
          </div>
        ) : null}
      </div>

      <p className="shrink-0 border-t border-hairline px-3 py-2 text-center text-[11px] text-muted">
        <Link href="/profil/notifications" className="font-semibold text-trust underline-offset-2 hover:underline">
          {t("prefsLink")}
        </Link>
      </p>
    </div>
  );
}