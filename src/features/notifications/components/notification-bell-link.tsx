"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Bell } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";
import { useUnreadNotificationCount } from "@/features/notifications/hooks/use-unread-notification-count";
import { NotificationDropdownPanel } from "@/features/notifications/components/notification-dropdown-panel";
import { NotificationDetailModal } from "@/features/notifications/components/notification-detail-modal";
import type { NotificationItem } from "@/features/notifications/api/parse";
import {
  consumePendingNotificationId,
  OPEN_NOTIFICATIONS_EVENT,
} from "@/features/notifications/lib/open-notifications-event";
import { useNotificationsInfinite } from "@/features/notifications/hooks/use-notifications";

/** Cloche : liste en dropdown, détail en modale. */
export function NotificationBellLink({ className }: { className?: string }) {
  const t = useTranslations("Notifications");
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<NotificationItem | null>(null);
  const [pendingDetailId, setPendingDetailId] = useState<string | null>(null);
  const { data: count, isPending } = useUnreadNotificationCount();
  const unread = count ?? 0;
  const badgeLabel = unread > 99 ? "99+" : String(unread);
  const showBadge = !isPending && unread > 0;

  const fetchList = open || pendingDetailId !== null;
  const listQ = useNotificationsInfinite(fetchList);

  const openPanel = useCallback(() => setOpen(true), []);
  const closePanel = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const pendingId = consumePendingNotificationId();
    if (pendingId) {
      setPendingDetailId(pendingId);
      setOpen(true);
    }
  }, []);

  useEffect(() => {
    if (!pendingDetailId || !listQ.data) return;
    const items = listQ.data.pages.flatMap((p) => p.items);
    const match = items.find((n) => n.id === pendingDetailId);
    if (match) {
      setDetail(match);
      setPendingDetailId(null);
      setOpen(false);
    }
  }, [pendingDetailId, listQ.data]);

  useEffect(() => {
    const onGlobalOpen = () => openPanel();
    window.addEventListener(OPEN_NOTIFICATIONS_EVENT, onGlobalOpen);
    return () => window.removeEventListener(OPEN_NOTIFICATIONS_EVENT, onGlobalOpen);
  }, [openPanel]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent | TouchEvent) => {
      const root = rootRef.current;
      if (root && !root.contains(event.target as Node)) {
        closePanel();
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closePanel();
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("touchstart", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("touchstart", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, closePanel]);

  const handleSelect = (item: NotificationItem) => {
    closePanel();
    setDetail(item);
  };

  return (
    <>
      <div ref={rootRef} className={cn("relative", className)}>
        <button
          type="button"
          className={cn(
            "relative flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-hairline bg-canvas text-ink-primary transition-colors hover:bg-brand-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-strong",
            open && "bg-brand-surface",
          )}
          aria-label={t("bellAria", { count: unread })}
          aria-expanded={open}
          aria-controls={panelId}
          aria-haspopup="dialog"
          onClick={() => setOpen((value) => !value)}
        >
          <Bell className="size-5" aria-hidden strokeWidth={2} />
          {showBadge ? (
            <span
              className="absolute -right-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-brand-strong px-1 text-[10px] font-bold leading-none text-white"
              aria-hidden
            >
              {badgeLabel}
            </span>
          ) : null}
        </button>

        {open ? (
          <div
            id={panelId}
            role="dialog"
            aria-label={t("dropdownTitle")}
            className="absolute right-0 top-[calc(100%+0.5rem)] z-[60] w-[min(100vw-2rem,22rem)] overflow-hidden rounded-[var(--radius-lg)] border border-hairline bg-surface shadow-[var(--shadow-2)] max-lg:fixed max-lg:right-3 max-lg:top-14 max-lg:left-3 max-lg:w-auto"
          >
            <NotificationDropdownPanel enabled={open} onSelect={handleSelect} />
          </div>
        ) : null}
      </div>

      <NotificationDetailModal item={detail} onClose={() => setDetail(null)} />
    </>
  );
}