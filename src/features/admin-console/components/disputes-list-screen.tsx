"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { DisputeItem } from "@/features/admin-console/api/parse";
import {
  useDisputesQuery,
  useResolveDisputeMutation,
} from "@/features/admin-console/hooks/use-admin-disputes";
import {
  disputeResolveSchema,
  type DisputeResolveValues,
} from "@/features/admin-console/schemas/dispute-resolve.schema";
import { AdminLayout } from "./admin-layout";
import { AdminQueryState } from "./admin-query-state";
import { SecureDocumentViewer } from "./secure-document-viewer";

export function DisputesListScreen() {
  const t = useTranslations("Admin.disputes");
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState<DisputeItem | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const query = useDisputesQuery(status || undefined);
  const mutation = useResolveDisputeMutation();

  const rows = useMemo(
    () => query.data?.pages.flatMap((p) => p.items) ?? [],
    [query.data],
  );

  const form = useForm<DisputeResolveValues>({
    resolver: zodResolver(disputeResolveSchema),
    defaultValues: {
      decision: "",
      decision_reason: "",
      payment_effect: "none",
    },
  });

  const columns: DataTableColumn<DisputeItem>[] = [
    { id: "id", header: t("colId"), accessor: (r) => r.id.slice(0, 8), sortable: true },
    { id: "status", header: t("colStatus"), accessor: (r) => r.status, sortable: true },
    {
      id: "role",
      header: t("colOpener"),
      accessor: (r) => r.opener_role,
      sortable: true,
    },
    {
      id: "created",
      header: t("colCreated"),
      accessor: (r) => new Date(r.created_at).toLocaleString("fr-FR"),
      sortable: true,
    },
    {
      id: "actions",
      header: t("colActions"),
      accessor: () => "",
      cell: (r) => (
        <Button type="button" variant="secondary" onClick={() => setSelected(r)}>
          {t("arbitrate")}
        </Button>
      ),
    },
  ];

  const onSubmit = form.handleSubmit(() => setConfirmOpen(true));

  const resolve = async () => {
    if (!selected) return;
    const body = form.getValues();
    const parsed = disputeResolveSchema.safeParse(body);
    if (!parsed.success) return;
    await mutation.mutateAsync({ disputeId: selected.id, body: parsed.data });
    setConfirmOpen(false);
    setSelected(null);
    form.reset();
  };

  return (
    <AdminLayout>
      <div className="space-y-4">
        <header>
          <h1 className="text-xl font-bold">{t("title")}</h1>
          <p className="text-sm text-muted">{t("subtitle")}</p>
        </header>

        <Card className="p-4">
          <Select
            label={t("filterStatus")}
            value={status}
            allowNone
            noneLabel={t("filterAll")}
            options={[
              { value: "open", label: t("statusOpen") },
              { value: "resolved", label: t("statusResolved") },
            ]}
            onValueChange={setStatus}
          />
        </Card>

        <AdminQueryState
          isLoading={query.isLoading}
          isFetching={query.isFetching}
          isError={query.isError}
          isEmpty={!query.isLoading && rows.length === 0}
          emptyTitle={t("emptyTitle")}
          emptyDescription={t("emptyDescription")}
          errorMessage={query.error?.message}
          onRetry={() => query.refetch()}
        >
          <DataTable
            rows={rows}
            columns={columns}
            exportFilename="litiges.csv"
            emptyLabel={t("emptyTitle")}
            getRowId={(r) => r.id}
          />
          {query.hasNextPage ? (
            <Button
              type="button"
              variant="secondary"
              className="mt-3 w-full"
              loading={query.isFetchingNextPage}
              disabled={query.isFetchingNextPage}
              onClick={() => void query.fetchNextPage()}
            >
              {t("loadMore")}
            </Button>
          ) : null}
        </AdminQueryState>

        {selected ? (
          <Card className="space-y-4 p-4">
            <h2 className="font-semibold">{t("detailTitle")}</h2>
            <p className="text-sm text-muted">{selected.reason}</p>
            {selected.evidence_note ? (
              <p className="text-sm">{selected.evidence_note}</p>
            ) : null}
            <label className="text-sm font-semibold">{t("evidence")}</label>
            <div className="space-y-4">
              {selected.evidence_file_ids.map((fileId) => (
                <SecureDocumentViewer key={fileId} fileId={fileId} />
              ))}
            </div>

            <form className="space-y-3" onSubmit={onSubmit}>
              <Input
                label={t("decisionLabel")}
                value={form.watch("decision")}
                onChange={(e) => form.setValue("decision", e.target.value)}
                error={form.formState.errors.decision?.message}
              />
              <Textarea
                label={t("decisionReason")}
                value={form.watch("decision_reason")}
                onChange={(e) =>
                  form.setValue("decision_reason", e.target.value, {
                    shouldValidate: true,
                  })
                }
                error={form.formState.errors.decision_reason?.message}
                rows={4}
                required
              />
              <Select
                label={t("paymentEffect")}
                value={form.watch("payment_effect")}
                options={[
                  { value: "none", label: "none" },
                  { value: "release", label: "release" },
                  { value: "partial_refund", label: "partial_refund" },
                  { value: "full_refund", label: "full_refund" },
                ]}
                onValueChange={(next) =>
                  form.setValue(
                    "payment_effect",
                    next as DisputeResolveValues["payment_effect"],
                    { shouldValidate: true },
                  )
                }
              />
              {form.watch("payment_effect") === "partial_refund" ? (
                <Input
                  label={t("refundAmount")}
                  inputMode="numeric"
                  value={form.watch("payment_refund_xaf") ?? ""}
                  onChange={(e) =>
                    form.setValue("payment_refund_xaf", Number(e.target.value))
                  }
                  error={form.formState.errors.payment_refund_xaf?.message}
                />
              ) : null}
              <Button
                type="submit"
                loading={mutation.isPending}
                disabled={mutation.isPending}
              >
                {t("submitResolution")}
              </Button>
            </form>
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
