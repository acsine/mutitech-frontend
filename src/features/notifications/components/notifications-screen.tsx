"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Header } from "@/components/ui/header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Tag } from "@/components/ui/tag";
import { Link, useRouter } from "@/navigation";
import { EngagementShell } from "@/components/layout/engagement-shell";
import { ChatQueryState } from "@/features/chat/components/chat-query-state";
import {
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useNotificationsInfinite,
} from "@/features/notifications/hooks/use-notifications";
import { notificationHref } from "@/features/notifications/lib/deep-link";

export function NotificationsScreen() {
  const t = useTranslations("Notifications");
  const router = useRouter();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const listQ = useNotificationsInfinite();
  const markOne = useMarkNotificationReadMutation();
  const markAll = useMarkAllNotificationsReadMutation();

  const items = useMemo(() => {
    const flat = listQ.data?.pages.flatMap((p) => p.items) ?? [];
    return unreadOnly ? flat.filter((n) => !n.read_at) : flat;
  }, [listQ.data, unreadOnly]);

  const unreadCount = useMemo(
    () =>
      (listQ.data?.pages.flatMap((p) => p.items) ?? []).filter((n) => !n.read_at)
        .length,
    [listQ.data],
  );

  return (
    <EngagementShell>
      <Header title={t("title")} subtitle={t("subtitle")} />
      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          type="button"
          variant={unreadOnly ? "primary" : "secondary"}
          onClick={() => setUnreadOnly(true)}
        >
          {t("filterUnread", { count: unreadCount })}
        </Button>
        <Button
          type="button"
          variant={!unreadOnly ? "primary" : "secondary"}
          onClick={() => setUnreadOnly(false)}
        >
          {t("filterAll")}
        </Button>
        <Button
          type="button"
          variant="ghost"
          loading={markAll.isPending}
          disabled={markAll.isPending || unreadCount === 0}
          onClick={() => void markAll.mutateAsync()}
        >
          {t("markAllRead")}
        </Button>
      </div>
      <ChatQueryState
        isLoading={listQ.isLoading}
        isError={listQ.isError}
        onRetry={() => void listQ.refetch()}
        errorMessage={t("error")}
      >
        {items.length === 0 ? (
          <EmptyState title={t("emptyTitle")} description={t("emptyBody")} />
        ) : (
          <ul className="mt-4 space-y-2" aria-label={t("title")}>
            {items.map((item) => {
              const href = notificationHref(item);
              return (
                <li key={item.id}>
                  <Card className="p-0">
                    <button
                      type="button"
                      className="flex w-full min-h-11 flex-col gap-1 px-4 py-3 text-left"
                      onClick={() => {
                        if (!item.read_at) {
                          void markOne.mutateAsync(item.id);
                        }
                        if (href) router.push(href);
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <p className="flex-1 text-sm font-semibold text-ink-primary">
                          {item.title}
                        </p>
                        {!item.read_at ? <Tag tone="trust">{t("unread")}</Tag> : null}
                      </div>
                      <p className="text-sm text-muted">{item.body}</p>
                      <time className="text-xs text-muted" dateTime={item.created_at}>
                        {new Date(item.created_at).toLocaleString()}
                      </time>
                    </button>
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
        {listQ.hasNextPage ? (
          <Button
            className="mt-4 w-full"
            variant="secondary"
            loading={listQ.isFetchingNextPage}
            disabled={listQ.isFetchingNextPage}
            onClick={() => void listQ.fetchNextPage()}
          >
            {t("loadMore")}
          </Button>
        ) : null}
        <p className="mt-6 text-center text-xs text-muted">
          <Link
            href="/profil/notifications"
            className="font-semibold text-trust underline"
          >
            {t("prefsLink")}
          </Link>
        </p>
      </ChatQueryState>
    </EngagementShell>
  );
}
