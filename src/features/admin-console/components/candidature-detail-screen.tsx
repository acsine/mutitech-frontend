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

  const form = useForm<CandidatureDecisionValues>({
    resolver: zodResolver(candidatureDecisionSchema),
    defaultValues: { decision: "hold", reason: "" },
  });

  const onSubmit = form.handleSubmit((values) => {
    setPendingValues(values);
    setConfirmOpen(true);
  });

  const runDecision = async () => {
    if (!pendingValues) return;
    await mutation.mutateAsync({ userId, body: pendingValues });
    setConfirmOpen(false);
    setPendingValues(null);
    form.reset({ decision: pendingValues.decision, reason: "" });
  };

  return (
    <AdminLayout>
      <AdminQueryState
        isLoading={detail.isLoading}
        isError={detail.isError}
        isEmpty={!detail.isLoading && detail.data === null}
        emptyTitle={t("notFoundTitle")}
        emptyDescription={t("notFoundDescription")}
        errorMessage={detail.error?.message}
        onRetry={() => void detail.refetch()}
      >
        {detail.data ? (
          <motion.div
            className="space-y-4"
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <header>
              <h1 className="text-xl font-bold">{detail.data.display_name}</h1>
              <Tag tone="neutral" className="mt-2">
                {detail.data.status}
              </Tag>
            </header>

            <Card className="space-y-2 p-4 text-sm">
              <p>
                <span className="font-semibold">{t("experience")} :</span>{" "}
                {detail.data.years_experience}
              </p>
              {detail.data.refusal_reason ? (
                <p className="text-muted">
                  <span className="font-semibold">{t("lastReason")} :</span>{" "}
                  {detail.data.refusal_reason}
                </p>
              ) : null}
            </Card>

            {detail.data.photo_file_id ? (
              <SecureDocumentViewer fileId={detail.data.photo_file_id} />
            ) : (
              <Card className="p-4 text-sm text-muted">{t("noPhoto")}</Card>
            )}

            <Card className="space-y-3 p-4">
              <h2 className="text-base font-semibold">{t("decisionTitle")}</h2>
              <form className="space-y-3" onSubmit={onSubmit} noValidate>
                <Select
                  label={t("decisionLabel")}
                  value={form.watch("decision")}
                  onChange={(e) =>
                    form.setValue(
                      "decision",
                      e.target.value as CandidatureDecisionValues["decision"],
                      { shouldValidate: true },
                    )
                  }
                >
                  <option value="validate">{t("decisionValidate")}</option>
                  <option value="refuse">{t("decisionRefuse")}</option>
                  <option value="hold">{t("decisionHold")}</option>
                  <option value="suspend">{t("decisionSuspend")}</option>
                  <option value="reactivate">{t("decisionReactivate")}</option>
                </Select>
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
                <Button type="submit" loading={mutation.isPending} disabled={mutation.isPending}>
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
              onConfirm={() => void runDecision()}
              onCancel={() => setConfirmOpen(false)}
            />
          </motion.div>
        ) : null}
      </AdminQueryState>
    </AdminLayout>
  );
}
