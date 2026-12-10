"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  useModerationPendingQuery,
  useResolveModerationMutation,
} from "@/features/admin-console/hooks/use-admin-moderation";
import type { components } from "@/lib/api/schema";
import { AdminLayout } from "./admin-layout";
import { AdminQueryState } from "./admin-query-state";

type ModerationCase = components["schemas"]["ModerationCaseResponse"];

function resourceTypeLabel(
  resourceType: string,
  t: (key: "resourceServiceRequest" | "resourceReview") => string,
): string {
  if (resourceType === "service_request") return t("resourceServiceRequest");
  if (resourceType === "review") return t("resourceReview");
  return resourceType;
}

export function ModerationScreen() {
  const t = useTranslations("Admin.moderation");
  const query = useModerationPendingQuery();
  const mutation = useResolveModerationMutation();
  const [selected, setSelected] = useState<ModerationCase | null>(null);
  const [note, setNote] = useState("");
  const [action, setAction] = useState("mask");
  const [confirmOpen, setConfirmOpen] = useState(false);

  const resolve = async () => {
    if (!selected) return;
    await mutation.mutateAsync({
      caseId: selected.id,
      action,
      resolution_note: note,
    });
    setConfirmOpen(false);
    setSelected(null);
    setNote("");
  };

  return (
    <AdminLayout>
      <div className="space-y-4">
        <header>
          <h1 className="text-xl font-bold">{t("title")}</h1>
          <p className="text-sm text-muted">{t("subtitle")}</p>
        </header>

        <AdminQueryState
          isLoading={query.isLoading}
          isFetching={query.isFetching}
          isError={query.isError}
          isEmpty={!query.isLoading && (query.data?.items.length ?? 0) === 0}
          emptyTitle={t("emptyTitle")}
          emptyDescription={t("emptyDescription")}
          errorMessage={query.error?.message}
          onRetry={() => query.refetch()}
        >
          <ul className="space-y-3">
            {query.data?.items.map((item) => (
              <li key={item.id}>
                <Card className="flex flex-wrap items-start justify-between gap-3 p-4">
                  <div>
                    <p className="font-semibold">
                      {resourceTypeLabel(item.resource_type, t)}
                    </p>
                    <p className="text-sm text-muted">
                      {item.report_reason ?? t("noReason")}
                    </p>
                    {item.resource_type === "service_request" ? (
                      <Link
                        href={`/admin/demandes/${item.resource_id}`}
                        className="mt-1 inline-block text-sm font-semibold text-brand-strong underline-offset-4 hover:underline"
                      >
                        {t("openRequest")}
                      </Link>
                    ) : null}
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setSelected(item)}
                  >
                    {t("review")}
                  </Button>
                </Card>
              </li>
            ))}
          </ul>
        </AdminQueryState>

        {selected ? (
          <Card className="space-y-3 p-4">
            <h2 className="font-semibold">{t("resolveTitle")}</h2>
            <div className="flex gap-2">
              <Button
                type="button"
                variant={action === "mask" ? "primary" : "secondary"}
                onClick={() => setAction("mask")}
              >
                {t("actionMask")}
              </Button>
              <Button
                type="button"
                variant={action === "dismiss" ? "primary" : "secondary"}
                onClick={() => setAction("dismiss")}
              >
                {t("actionDismiss")}
              </Button>
            </div>
            <Textarea
              label={t("noteLabel")}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              required
            />
            <Button
              type="button"
              loading={mutation.isPending}
              disabled={note.trim().length < 3 || mutation.isPending}
              onClick={() => setConfirmOpen(true)}
            >
              {t("submit")}
            </Button>
          </Card>
        ) : null}

        <ConfirmDialog
          open={confirmOpen}
          title={t("confirmTitle")}
          description={t("confirmDescription")}
          confirmLabel={t("confirmAction")}
          cancelLabel={t("confirmCancel")}
          confirmLoading={mutation.isPending}
          onConfirm={resolve}
          onCancel={() => setConfirmOpen(false)}
        />
      </div>
    </AdminLayout>
  );
}
