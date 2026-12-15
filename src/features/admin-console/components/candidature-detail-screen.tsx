"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Select } from "@/components/ui/select";
import { Tag } from "@/components/ui/tag";
import { Textarea } from "@/components/ui/textarea";
import {
  candidatureDecisionSchema,
  type CandidatureDecisionValues,
} from "@/features/admin-console/schemas/candidature-decision.schema";
import {
  useCandidatureDecisionMutation,
  useCandidatureDetailQuery,
} from "@/features/admin-console/hooks/use-admin-candidatures";
import { AdminLayout } from "./admin-layout";
import { AdminQueryState } from "./admin-query-state";
import { CandidatureStatusTag } from "./candidature-status-tag";
import { SecureDocumentViewer } from "./secure-document-viewer";

export function CandidatureDetailScreen({ userId }: { userId: string }) {
  const t = useTranslations("Admin.candidatureDetail");
  const reducedMotion = useReducedMotion();
  const detail = useCandidatureDetailQuery(userId);
  const mutation = useCandidatureDecisionMutation();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingValues, setPendingValues] = useState<CandidatureDecisionValues | null>(
    null,
  );
  const [decisionError, setDecisionError] = useState<string | null>(null);
  const [decisionSuccess, setDecisionSuccess] = useState<string | null>(null);

  const form = useForm<CandidatureDecisionValues>({
    resolver: zodResolver(candidatureDecisionSchema),
    mode: "onBlur",
    defaultValues: { decision: "hold", reason: "" },
  });

  const onSubmit = form.handleSubmit(
    (values) => {
      setDecisionError(null);
      setDecisionSuccess(null);
      setPendingValues(values);
      setConfirmOpen(true);
    },
    () => {
      setDecisionError(t("decisionFormInvalid"));
    },
  );

  const runDecision = async () => {
    if (!pendingValues) return;
    setDecisionError(null);
    try {
      await mutation.mutateAsync({ userId, body: pendingValues });
      setConfirmOpen(false);
      setPendingValues(null);
      setDecisionSuccess(t("decisionSaved"));
      form.reset({ decision: pendingValues.decision, reason: "" });
      await detail.refetch();
    } catch (error) {
      setDecisionError((error as Error).message || t("decisionFailed"));
    }
  };

  const data = detail.data;
  const identityDocs =
    data?.documents.filter((doc) => doc.doc_type === "identity") ?? [];
  const otherDocs =
    data?.documents.filter((doc) => doc.doc_type !== "identity") ?? [];

  return (
    <AdminLayout>
      <AdminQueryState
        isLoading={detail.isLoading}
        isFetching={detail.isFetching}
        isError={detail.isError}
        isEmpty={!detail.isLoading && !detail.isError && data === undefined}
        emptyTitle={t("notFoundTitle")}
        emptyDescription={t("notFoundDescription")}
        errorMessage={detail.error?.message}
        onRetry={() => detail.refetch()}
      >
        {data ? (
          <motion.div
            className="space-y-4"
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <header>
              <h1 className="text-xl font-bold">{data.display_name}</h1>
              <div className="mt-2">
                <CandidatureStatusTag status={data.status} />
              </div>
            </header>

            <Card className="space-y-2 p-4 text-sm">
              <h2 className="text-base font-semibold">{t("sectionContact")}</h2>
              <p>
                <span className="font-semibold">{t("fieldEmail")} :</span> {data.email}
              </p>
              <p>
                <span className="font-semibold">{t("fieldCity")} :</span>{" "}
                {data.account_city ?? "—"}
              </p>
              <p>
                <span className="font-semibold">{t("fieldDistrict")} :</span>{" "}
                {data.district ?? "—"}
              </p>
            </Card>

            <Card className="space-y-2 p-4 text-sm">
              <h2 className="text-base font-semibold">{t("sectionProfile")}</h2>
              <p>
                <span className="font-semibold">{t("experience")} :</span>{" "}
                {data.years_experience}
              </p>
              {data.bio ? (
                <p>
                  <span className="font-semibold">{t("fieldBio")} :</span> {data.bio}
                </p>
              ) : null}
              {data.specialties.length > 0 ? (
                <div className="flex flex-wrap gap-2 pt-1">
                  {data.specialties.map((spec) => (
                    <Tag key={spec.id} tone="brand">
                      {spec.label}
                    </Tag>
                  ))}
                </div>
              ) : (
                <p className="text-muted">{t("noSpecialties")}</p>
              )}
              {data.service_zone ? (
                <p className="text-muted">
                  {t("fieldZone", {
                    lat: data.service_zone.latitude?.toFixed(4) ?? "—",
                    lng: data.service_zone.longitude?.toFixed(4) ?? "—",
                    km: data.service_zone.radius_km ?? "—",
                  })}
                </p>
              ) : (
                <p className="text-muted">{t("noZone")}</p>
              )}
              {data.submitted_at ? (
                <p>
                  <span className="font-semibold">{t("fieldSubmitted")} :</span>{" "}
                  {new Date(data.submitted_at).toLocaleString("fr-FR")}
                </p>
              ) : null}
              {data.refusal_reason ? (
                <p className="text-muted">
                  <span className="font-semibold">{t("lastReason")} :</span>{" "}
                  {data.refusal_reason}
                </p>
              ) : null}
            </Card>

            <div className="space-y-2">
              <h2 className="text-base font-semibold">{t("sectionPhoto")}</h2>
              {data.photo_file_id ? (
                <SecureDocumentViewer fileId={data.photo_file_id} />
              ) : (
                <Card className="p-4 text-sm text-muted">{t("noPhoto")}</Card>
              )}
            </div>

            <div className="space-y-3">
              <h2 className="text-base font-semibold">{t("sectionIdentity")}</h2>
              {identityDocs.length === 0 ? (
                <Card className="p-4 text-sm text-muted">{t("noIdentity")}</Card>
              ) : (
                identityDocs.map((doc, index) => (
                  <div key={doc.file_id} className="space-y-1">
                    <p className="text-sm font-medium text-ink-secondary">
                      {index === 0 ? t("cniFront") : index === 1 ? t("cniBack") : t("cniOther")}
                    </p>
                    <SecureDocumentViewer fileId={doc.file_id} />
                  </div>
                ))
              )}
            </div>

            {otherDocs.length > 0 ? (
              <div className="space-y-3">
                <h2 className="text-base font-semibold">{t("sectionOtherDocs")}</h2>
                {otherDocs.map((doc) => (
                  <div key={doc.file_id} className="space-y-1">
                    <p className="text-sm font-medium capitalize text-ink-secondary">
                      {doc.doc_type}
                    </p>
                    <SecureDocumentViewer fileId={doc.file_id} />
                  </div>
                ))}
              </div>
            ) : null}

            {decisionSuccess ? (
              <p
                className="rounded-[var(--radius-md)] bg-success-bg px-4 py-3 text-sm text-success"
                role="status"
              >
                {decisionSuccess}
              </p>
            ) : null}

            <Card className="relative space-y-3 p-4">
              {mutation.isPending ? (
                <p
                  className="absolute inset-0 z-10 flex items-center justify-center rounded-[var(--radius-lg)] bg-surface/80 text-sm font-medium text-ink-primary"
                  role="status"
                  aria-live="polite"
                >
                  {t("decisionSaving")}
                </p>
              ) : null}
              <h2 className="text-base font-semibold">{t("decisionTitle")}</h2>
              <form className="space-y-3" onSubmit={onSubmit} noValidate>
                <Select
                  label={t("decisionLabel")}
                  value={form.watch("decision")}
                  options={[
                    { value: "validate", label: t("decisionValidate") },
                    { value: "refuse", label: t("decisionRefuse") },
                    { value: "hold", label: t("decisionHold") },
                    { value: "suspend", label: t("decisionSuspend") },
                    { value: "reactivate", label: t("decisionReactivate") },
                  ]}
                  onValueChange={(next) =>
                    form.setValue(
                      "decision",
                      next as CandidatureDecisionValues["decision"],
                      { shouldValidate: true },
                    )
                  }
                />
                <Textarea
                  label={t("reasonLabel")}
                  value={form.watch("reason")}
                  onChange={(e) =>
                    form.setValue("reason", e.target.value, { shouldValidate: true })
                  }
                  onBlur={() => void form.trigger("reason")}
                  error={form.formState.errors.reason?.message}
                  rows={4}
                  required
                />
                {decisionError ? (
                  <p className="text-sm text-error" role="alert">
                    {decisionError}
                  </p>
                ) : null}
                <Button
                  type="submit"
                  loading={mutation.isPending}
                  disabled={mutation.isPending}
                >
                  {t("submitDecision")}
                </Button>
              </form>
            </Card>

            <ConfirmDialog
              open={confirmOpen}
              title={t("confirmTitle")}
              description={t("confirmDescription")}
              confirmLabel={t("confirmAction")}
              cancelLabel={t("confirmCancel")}
              confirmLoading={mutation.isPending}
              onConfirm={runDecision}
              onCancel={() => {
                if (!mutation.isPending) {
                  setConfirmOpen(false);
                  setPendingValues(null);
                }
              }}
            />
          </motion.div>
        ) : null}
      </AdminQueryState>
    </AdminLayout>
  );
}