"use client";

import Image from "next/image";
import { Link } from "@/navigation";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Tag } from "@/components/ui/tag";
import { useSignedFileUrl } from "@/features/chat/hooks/use-signed-file-url";
import {
  useAdminAssignTechnicianMutation,
  useAdminCancelRequestMutation,
  useAdminFlagRequestMutation,
  useAdminRequestDetailQuery,
  useAdminRequestQuotesQuery,
} from "@/features/admin-console/hooks/use-admin-requests";
import { useAdminUsersQuery } from "@/features/admin-console/hooks/use-admin-users";
import { computeLaborCommissionSplit } from "@/lib/commission";
import { useSpecialtiesQuery } from "@/features/admin-console/hooks/use-admin-referential";
import { AdminLayout } from "./admin-layout";
import { AdminQueryState } from "./admin-query-state";

function RequestPhoto({ fileId }: { fileId: string }) {
  const signed = useSignedFileUrl(fileId);
  if (signed.isLoading || !signed.data?.url) {
    return (
      <div className="flex size-24 items-center justify-center rounded-md border border-hairline bg-canvas text-xs text-muted">
        …
      </div>
    );
  }
  return (
    <div className="relative size-24 overflow-hidden rounded-md border border-hairline">
      <Image src={signed.data.url} alt="" fill className="object-cover" sizes="96px" />
    </div>
  );
}

export function ServiceRequestDetailScreen({ requestId }: { requestId: string }) {
  const t = useTranslations("Admin.requests");
  const detailQ = useAdminRequestDetailQuery(requestId);
  const quotesQ = useAdminRequestQuotesQuery(requestId, Boolean(detailQ.data));
  const specialties = useSpecialtiesQuery();
  const techniciansQ = useAdminUsersQuery({
    page: 1,
    limit: 100,
    role: "technician",
    status: "active",
  });
  const cancelM = useAdminCancelRequestMutation();
  const flagM = useAdminFlagRequestMutation();
  const assignM = useAdminAssignTechnicianMutation();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [moderationReason, setModerationReason] = useState("");
  const [confirmFlag, setConfirmFlag] = useState(false);
  const [selectedTechnicianId, setSelectedTechnicianId] = useState("");

  const verifiedTechnicians = useMemo(
    () => (techniciansQ.data?.items ?? []).filter((u) => u.technician_verified),
    [techniciansQ.data?.items],
  );

  const techLabelById = useMemo(() => {
    const map = new Map<string, string>();
    for (const u of verifiedTechnicians) {
      map.set(u.id, u.display_name || u.email);
    }
    return map;
  }, [verifiedTechnicians]);

  const specialtyLabel =
    specialties.data?.find((s) => s.id === detailQ.data?.specialty_id)?.label ??
    detailQ.data?.specialty_id;

  const onFlag = async () => {
    if (!moderationReason.trim()) return;
    await flagM.mutateAsync({ requestId, reason: moderationReason.trim() });
    setConfirmFlag(false);
    setModerationReason("");
  };

  return (
    <AdminLayout>
      <div className="space-y-4">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm text-muted">
              <Link href="/admin/demandes" className="text-trust hover:underline">
                {t("backList")}
              </Link>
            </p>
            <h1 className="text-xl font-bold">{t("detailTitle")}</h1>
            {detailQ.data ? (
              <p className="text-sm text-muted">
                {t("trackingLabel", { code: detailQ.data.tracking_code })}
              </p>
            ) : null}
          </div>
        </header>

        <AdminQueryState
          isLoading={detailQ.isLoading}
          isFetching={detailQ.isFetching}
          isError={detailQ.isError}
          errorMessage={detailQ.error?.message}
          onRetry={() => detailQ.refetch()}
        >
          {detailQ.data ? (
            <>
              <Card className="grid gap-3 p-4 sm:grid-cols-2">
                <dl className="space-y-2 text-sm">
                  <div>
                    <dt className="text-muted">{t("fieldStatus")}</dt>
                    <dd className="font-semibold">{detailQ.data.status}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">{t("fieldSpecialty")}</dt>
                    <dd className="font-semibold">{specialtyLabel}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">{t("fieldUrgency")}</dt>
                    <dd className="font-semibold">{detailQ.data.urgency}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">{t("fieldMission")}</dt>
                    <dd className="font-semibold">
                      {detailQ.data.mission_status ?? t("noMission")}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted">{t("fieldQuotes")}</dt>
                    <dd className="font-semibold">
                      <Tag tone="brand">
                        {t("quotesBadge", { count: detailQ.data.quotes_count })}
                      </Tag>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted">{t("fieldAssignedTech")}</dt>
                    <dd className="font-semibold">
                      {detailQ.data.assigned_technician_id
                        ? (techLabelById.get(detailQ.data.assigned_technician_id) ??
                          detailQ.data.assigned_technician_id.slice(0, 8))
                        : t("noAssignedTech")}
                    </dd>
                  </div>
                </dl>
                <dl className="space-y-2 text-sm">
                  <div>
                    <dt className="text-muted">{t("fieldPhone")}</dt>
                    <dd className="font-semibold">{detailQ.data.phone ?? "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">{t("fieldEmail")}</dt>
                    <dd className="font-semibold">{detailQ.data.email ?? "—"}</dd>
                  </div>
                  {detailQ.data.location ? (
                    <div>
                      <dt className="text-muted">{t("fieldLocation")}</dt>
                      <dd className="font-semibold">
                        {detailQ.data.location.latitude.toFixed(5)},{" "}
                        {detailQ.data.location.longitude.toFixed(5)}
                      </dd>
                    </div>
                  ) : null}
                  {detailQ.data.open_dispute ? (
                    <p className="text-sm font-semibold text-warning">
                      {t("openDispute")}
                    </p>
                  ) : null}
                </dl>
              </Card>

              <Card className="p-4">
                <h2 className="text-sm font-semibold">{t("fieldDescription")}</h2>
                <p className="mt-2 whitespace-pre-wrap break-all text-sm text-ink-secondary">
                  {detailQ.data.description}
                </p>
              </Card>

              <Card className="space-y-3 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold">{t("quotesSectionTitle")}</h2>
                  {detailQ.data.quotes_count > 0 ? (
                    <Tag tone="brand">
                      {t("quotesBadge", { count: detailQ.data.quotes_count })}
                    </Tag>
                  ) : null}
                </div>
                {quotesQ.isLoading ? (
                  <p className="text-sm text-muted">{t("quotesLoading")}</p>
                ) : null}
                {quotesQ.isError ? (
                  <p className="text-sm text-error">{quotesQ.error?.message}</p>
                ) : null}
                {!quotesQ.isLoading && (quotesQ.data?.length ?? 0) === 0 ? (
                  <p className="text-sm text-muted">{t("quotesEmpty")}</p>
                ) : null}
                <ul className="space-y-2">
                  {(quotesQ.data ?? []).map((quote) => {
                    const split = computeLaborCommissionSplit(quote.labor_xaf);
                    return (
                      <li
                        key={quote.id}
                        className="rounded-[var(--radius-md)] border border-hairline bg-canvas p-3 text-sm"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-bold">
                            {t("quoteTotal", { amount: quote.total_xaf })}
                          </p>
                          <Tag tone="neutral">{quote.status}</Tag>
                        </div>
                        <p className="mt-1 text-xs text-muted">
                          {t("quoteTechnician", {
                            name:
                              techLabelById.get(quote.technician_user_id) ??
                              quote.technician_user_id.slice(0, 8),
                          })}
                        </p>
                        <p className="text-xs text-muted">
                          {t("quoteBreakdown", {
                            labor: quote.labor_xaf,
                            parts: quote.parts_xaf,
                            commission: split.commissionXaf,
                          })}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              </Card>

              <Card className="space-y-3 p-4">
                <h2 className="text-sm font-semibold">{t("assignTitle")}</h2>
                <p className="text-sm text-muted">{t("assignHint")}</p>
                <Select
                  label={t("assignSelectLabel")}
                  value={selectedTechnicianId}
                  allowNone
                  noneLabel={t("assignSelectPlaceholder")}
                  options={verifiedTechnicians.map((tech) => ({
                    value: tech.id,
                    label: `${tech.display_name || tech.email}${tech.city ? ` — ${tech.city}` : ""}`,
                  }))}
                  onValueChange={setSelectedTechnicianId}
                />
                <Button
                  type="button"
                  loading={assignM.isPending}
                  disabled={
                    !selectedTechnicianId ||
                    detailQ.data.status === "cancelled" ||
                    detailQ.data.status === "expired"
                  }
                  onClick={() =>
                    assignM.mutateAsync({
                      requestId,
                      technicianUserId: selectedTechnicianId,
                    })
                  }
                >
                  {t("assignAction")}
                </Button>
              </Card>

              {detailQ.data.photo_file_ids.length > 0 ? (
                <Card className="p-4">
                  <h2 className="text-sm font-semibold">{t("photos")}</h2>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {detailQ.data.photo_file_ids.map((id) => (
                      <li key={id}>
                        <RequestPhoto fileId={id} />
                      </li>
                    ))}
                  </ul>
                </Card>
              ) : null}

              <Card className="flex flex-col gap-3 p-4">
                <h2 className="text-sm font-semibold">{t("actionsTitle")}</h2>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={
                      detailQ.data.status === "cancelled" ||
                      detailQ.data.status === "expired"
                    }
                    onClick={() => setConfirmCancel(true)}
                  >
                    {t("cancelRequest")}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setConfirmFlag(true)}
                  >
                    {t("openModeration")}
                  </Button>
                  <Link
                    href="/admin/litiges"
                    className="inline-flex min-h-11 items-center rounded-[var(--radius-md)] border border-hairline px-4 text-sm font-semibold text-trust"
                  >
                    {t("viewDisputes")}
                  </Link>
                  <Link
                    href="/admin/moderation"
                    className="inline-flex min-h-11 items-center rounded-[var(--radius-md)] border border-hairline px-4 text-sm font-semibold text-trust"
                  >
                    {t("moderationQueue")}
                  </Link>
                </div>
                <Textarea
                  label={t("moderationReasonLabel")}
                  value={moderationReason}
                  onChange={(e) => setModerationReason(e.target.value)}
                  placeholder={t("moderationReasonPlaceholder")}
                />
              </Card>
            </>
          ) : null}
        </AdminQueryState>

        <ConfirmDialog
          open={confirmCancel}
          title={t("cancelConfirmTitle")}
          description={t("cancelConfirmDescription")}
          confirmLabel={t("cancelConfirmAction")}
          cancelLabel={t("cancelConfirmBack")}
          confirmLoading={cancelM.isPending}
          onConfirm={async () => {
            await cancelM.mutateAsync(requestId);
            setConfirmCancel(false);
          }}
          onCancel={() => setConfirmCancel(false)}
        />

        <ConfirmDialog
          open={confirmFlag}
          title={t("flagConfirmTitle")}
          description={t("flagConfirmDescription")}
          confirmLabel={t("flagConfirmAction")}
          cancelLabel={t("cancelConfirmBack")}
          confirmLoading={flagM.isPending}
          onConfirm={onFlag}
          onCancel={() => setConfirmFlag(false)}
        />
      </div>
    </AdminLayout>
  );
}
