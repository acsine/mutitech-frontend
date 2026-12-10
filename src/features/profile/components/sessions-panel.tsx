"use client";

import { Laptop, Smartphone } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { getOrCreateDeviceId } from "@/lib/api/device";
import { groupSessionsByDevice } from "@/features/profile/lib/group-sessions";
import {
  useRevokeSessionMutation,
  useSessionsQuery,
} from "@/features/profile/hooks/use-sessions";
import { cn } from "@/lib/cn";

function formatLastActive(iso: string, locale: string): string {
  try {
    return new Date(iso).toLocaleString(locale === "en" ? "en-GB" : "fr-FR", {
      dateStyle: "short",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

export function SessionsPanel() {
  const t = useTranslations("Profile");
  const locale = useLocale();
  const { push } = useToast();
  const sessionsQuery = useSessionsQuery();
  const revokeMutation = useRevokeSessionMutation();
  const currentDeviceId = getOrCreateDeviceId();

  if (sessionsQuery.isLoading) {
    return <Skeleton className="h-48 w-full" />;
  }
  if (sessionsQuery.isError) {
    return (
      <ErrorState
        title={t("sessionsLoadError")}
        message={t("prefsError")}
        onRetry={() => sessionsQuery.refetch()}
        retrying={sessionsQuery.isFetching}
      />
    );
  }

  const sessions = sessionsQuery.data ?? [];
  const groups = groupSessionsByDevice(sessions, currentDeviceId);

  if (groups.length === 0) {
    return (
      <EmptyState
        title={t("sessionsEmptyTitle")}
        description={t("sessionsEmptyBody")}
      />
    );
  }

  const revokeDevice = (sessionIds: string[]) => {
    void (async () => {
      try {
        for (const id of sessionIds) {
          await revokeMutation.mutateAsync(id);
        }
        push(t("sessionRevoked"), "success");
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : t("prefsError");
        push(message, "error");
      }
    })();
  };

  const rowGrid =
    "grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-[minmax(0,1.2fr)_minmax(6rem,auto)_minmax(10rem,auto)_auto] lg:items-center lg:gap-4";

  return (
    <Card className="overflow-hidden p-0">
      <div
        className={cn(
          "hidden border-b border-hairline bg-canvas/80 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-muted lg:grid",
          rowGrid,
        )}
        aria-hidden
      >
        <span>{t("sessionsColDevice")}</span>
        <span className="hidden lg:block">{t("sessionsColPlatform")}</span>
        <span className="hidden lg:block">{t("sessionsColActivity")}</span>
        <span className="sr-only">{t("sessionsColAction")}</span>
      </div>
      <ul className="divide-y divide-hairline">
        {groups.map((group) => {
          const Icon = group.platform === "web" ? Laptop : Smartphone;
          const idsToRevoke = group.is_current
            ? group.session_ids.slice(1)
            : group.session_ids;
          const canRevoke = idsToRevoke.length > 0;
          const revoking =
            revokeMutation.isPending &&
            revokeMutation.variables !== undefined &&
            idsToRevoke.includes(revokeMutation.variables);

          return (
            <li key={group.key} className={cn("px-4 py-4", rowGrid)}>
              <div className="flex min-w-0 items-start gap-3 lg:items-center">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-canvas text-trust">
                  <Icon className="size-4" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink-primary">
                    {group.device_label ?? t("unknownDevice")}
                    {group.is_current ? (
                      <span className="font-normal text-muted"> ({t("currentDevice")})</span>
                    ) : null}
                  </p>
                  {group.session_ids.length > 1 ? (
                    <p className="mt-0.5 text-xs text-muted">
                      {t("sessionsGroupedCount", { count: group.session_ids.length })}
                    </p>
                  ) : null}
                  <p className="mt-1 text-xs text-muted lg:hidden">
                    {(group.platform ?? "web").toLowerCase()} ·{" "}
                    {formatLastActive(group.last_active_at, locale)}
                  </p>
                </div>
              </div>
              <p className="hidden text-sm capitalize text-muted lg:block">
                {group.platform ?? "web"}
              </p>
              <p className="hidden text-sm text-muted lg:block">
                {formatLastActive(group.last_active_at, locale)}
              </p>
              <div className="flex justify-end sm:col-span-2 lg:col-span-1 lg:justify-end">
                {canRevoke ? (
                  <Button
                    type="button"
                    variant="secondary"
                    className="min-h-10 w-full sm:w-auto"
                    loading={revoking}
                    onClick={() => revokeDevice(idsToRevoke)}
                    disabled={revokeMutation.isPending}
                  >
                    {t("revokeSession")}
                  </Button>
                ) : (
                  <span className="text-xs text-muted lg:pr-1">{t("sessionsCurrentHint")}</span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}