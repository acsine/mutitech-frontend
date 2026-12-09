"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";
import { useRouter } from "@/navigation";
import type { NotificationItem } from "@/features/notifications/api/parse";
import { notificationHref } from "@/features/notifications/lib/deep-link";
import { useMarkNotificationReadMutation } from "@/features/notifications/hooks/use-notifications";

function formatWhen(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("fr-FR", { dateStyle: "full", timeStyle: "short" });
}

/** Détail complet d’une notification (modale). */
export function NotificationDetailModal({
  item,
  onClose,
}: {
  item: NotificationItem | null;
  onClose: () => void;
}) {
  const t = useTranslations("Notifications");
  const router = useRouter();
  const markRead = useMarkNotificationReadMutation();
  const href = item ? notificationHref(item) : null;

  useEffect(() => {
    if (!item || item.read_at) return;
    void markRead.mutateAsync(item.id);
  }, [item, markRead]);

  return (
    <BottomSheet
      open={item !== null}
      title={item?.title ?? t("title")}
      onClose={onClose}
      size="wide"
      closeLabel={t("modalClose")}
      footer={
        item ? (
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button type="button" variant="secondary" className="sm:flex-1" onClick={onClose}>
              {t("modalClose")}
            </Button>
            {href ? (
              <Button
                type="button"
                className="sm:flex-1"
                onClick={() => {
                  onClose();
                  router.push(href);
                }}
              >
                {t("openRelated")}
              </Button>
            ) : null}
          </div>
        ) : null
      }
    >
      {item ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {!item.read_at ? <Tag tone="trust">{t("unread")}</Tag> : null}
            <time className="text-sm text-muted" dateTime={item.created_at}>
              {formatWhen(item.created_at)}
            </time>
          </div>
          <p className="whitespace-pre-wrap text-base leading-relaxed text-ink-primary">{item.body}</p>
          <p className="text-xs text-muted">
            <span className="font-semibold">{t("typeLabel")}</span> {item.notification_type}
          </p>
        </div>
      ) : null}
    </BottomSheet>
  );
}