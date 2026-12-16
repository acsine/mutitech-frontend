"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "@/navigation";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tag } from "@/components/ui/tag";
import { Textarea } from "@/components/ui/textarea";
import { QuotePartsLinesField } from "@/features/technician-workspace/components/quote-parts-lines-field";
import { useRequestDetailQuery } from "@/features/technician-workspace/hooks/use-request-detail";
import { useSpecialtiesQuery } from "@/features/technician-workspace/hooks/use-specialties-query";
import {
  buildQuotePartsPayload,
  coerceAmountXaf,
  quoteFormSchema,
  type QuoteFormValues,
} from "@/features/technician-workspace/schemas/quote.schema";
import { useSendQuoteMutation } from "@/features/technician-workspace/hooks/use-send-quote";
import { computeLaborCommissionSplit } from "@/lib/commission";
import { QuotePayinFeeHint } from "@/features/client-journey/components/quote-payin-fee-hint";

export function QuoteComposeScreen({ requestId }: { requestId: string }) {
  const t = useTranslations("Technician.quote");
  const tNearby = useTranslations("Technician.nearby");
  const router = useRouter();
  const send = useSendQuoteMutation();
  const detailQ = useRequestDetailQuery(requestId, true);
  const specialtiesQ = useSpecialtiesQuery();

  const {
    register,
    handleSubmit,
    watch,
    control,
    formState: { errors },
  } = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteFormSchema),
    defaultValues: {
      technicianMessage: "",
      laborXaf: 5000,
      partsLines: [{ label: "", amountXaf: 0 }],
      delayHours: 2,
      validityHours: 48,
      warrantyDays: 30,
      travelIncluded: true,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "partsLines",
  });

  const labor = coerceAmountXaf(watch("laborXaf"));
  const partsLines = watch("partsLines") || [];
  const partsPayload = buildQuotePartsPayload(partsLines);
  const total = labor + partsPayload.parts_xaf;
  const split = computeLaborCommissionSplit(labor);
  const messageLen = watch("technicianMessage")?.length ?? 0;

  const detail = detailQ.data;
  const specialtyLabel =
    specialtiesQ.data?.find((s) => s.id === detail?.specialty_id)?.label ??
    detail?.specialty_id;

  const onSubmit = handleSubmit(async (values) => {
    const parts = buildQuotePartsPayload(values.partsLines);
    await send.mutateAsync({
      requestId,
      values,
      partsXaf: parts.parts_xaf,
      partsBreakdown: parts.parts_breakdown,
    });
    router.push("/technicien/demandes-proches");
  });

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-6 pb-8">
      <header className="space-y-3">
        <ButtonLink
          href="/technicien/demandes-proches"
          variant="secondary"
          className="w-fit"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {t("backToNearby")}
        </ButtonLink>
        <div>
          <h1 className="text-2xl font-bold text-ink-primary">{t("title")}</h1>
          <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted">
            {t("pageLead")}
          </p>
        </div>
      </header>

      <Card className="min-w-0 p-4 sm:p-6 lg:p-8">
        <form
          id="quote-compose-form"
          className="flex min-w-0 flex-col gap-6"
          onSubmit={onSubmit}
        >
          <div className="grid min-w-0 gap-6 lg:grid-cols-2 lg:items-start lg:gap-8">
            <div className="flex min-w-0 flex-col gap-6">
              {detailQ.isLoading ? (
                <Skeleton
                  className="h-28 w-full rounded-[var(--radius-xl)]"
                  aria-hidden
                />
              ) : null}
              {detail ? (
                <div className="min-w-0 space-y-2 rounded-[var(--radius-lg)] border border-hairline bg-canvas p-4 sm:p-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                    {t("requestContext")}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {specialtyLabel ? <Tag tone="trust">{specialtyLabel}</Tag> : null}
                    <Tag tone="neutral">{detail.urgency}</Tag>
                  </div>
                  <p className="text-sm leading-relaxed text-ink-primary break-all whitespace-pre-wrap">
                    {detail.description}
                  </p>
                </div>
              ) : null}

              <section
                className="flex min-h-0 flex-1 flex-col gap-2"
                aria-labelledby="quote-message-heading"
              >
                <h2
                  id="quote-message-heading"
                  className="text-base font-semibold text-ink-primary"
                >
                  {t("messageSection")}
                </h2>
                <p className="text-sm text-muted">{t("messageHint")}</p>
                <Textarea
                  className="min-h-[14rem] flex-1 lg:min-h-[20rem]"
                  label={t("messageLabel")}
                  rows={8}
                  error={errors.technicianMessage?.message}
                  {...register("technicianMessage")}
                />
                <p className="text-xs text-muted" aria-live="polite">
                  {t("messageCounter", { count: messageLen, min: 40 })}
                </p>
              </section>
            </div>

            <div className="flex min-w-0 flex-col gap-6">
              <section className="space-y-3" aria-labelledby="quote-pricing-heading">
                <h2
                  id="quote-pricing-heading"
                  className="text-base font-semibold text-ink-primary"
                >
                  {t("pricingSection")}
                </h2>
                <div className="grid gap-3 sm:grid-cols-[1fr_minmax(0,1.1fr)]">
                  <Input
                    label={t("labor")}
                    type="number"
                    inputMode="numeric"
                    error={errors.laborXaf?.message}
                    {...register("laborXaf")}
                  />
                  <label className="flex min-h-11 cursor-pointer items-center gap-3 self-end rounded-[var(--radius-md)] border border-hairline bg-surface px-3 py-2 text-sm">
                    <input
                      type="checkbox"
                      className="size-4 shrink-0 accent-[var(--color-brand-strong)]"
                      {...register("travelIncluded")}
                    />
                    <span>{t("travelIncluded")}</span>
                  </label>
                </div>
                <QuotePartsLinesField
                  fields={fields}
                  register={register}
                  append={append}
                  remove={remove}
                  partsTotal={partsPayload.parts_xaf}
                  lineErrors={
                    errors.partsLines?.message ?? errors.partsLines?.root?.message
                  }
                />
              </section>

              <section className="space-y-3" aria-labelledby="quote-terms-heading">
                <h2
                  id="quote-terms-heading"
                  className="text-base font-semibold text-ink-primary"
                >
                  {t("termsSection")}
                </h2>
                <div className="grid gap-3 sm:grid-cols-3">
                  <Input
                    label={t("delay")}
                    type="number"
                    inputMode="numeric"
                    error={errors.delayHours?.message}
                    {...register("delayHours")}
                  />
                  <Input
                    label={t("validity")}
                    type="number"
                    inputMode="numeric"
                    error={errors.validityHours?.message}
                    {...register("validityHours")}
                  />
                  <Input
                    label={t("warranty")}
                    type="number"
                    inputMode="numeric"
                    error={errors.warrantyDays?.message}
                    {...register("warrantyDays")}
                  />
                </div>
              </section>

              <aside
                className="rounded-[var(--radius-lg)] border border-hairline bg-brand-surface px-4 py-3 text-sm text-ink-secondary lg:sticky lg:top-4"
                role="status"
                aria-live="polite"
              >
                <p className="font-semibold text-ink-primary">
                  {t("total", { amount: total.toLocaleString("fr-FR") })}
                </p>
                <p className="mt-1">
                  {t("breakdownClient", {
                    labor: labor.toLocaleString("fr-FR"),
                    parts: partsPayload.parts_xaf.toLocaleString("fr-FR"),
                  })}
                </p>
                <p className="mt-2">
                  {t("commission", {
                    rate: split.ratePercent,
                    amount: split.commissionXaf.toLocaleString("fr-FR"),
                  })}
                </p>
                <p className="mt-1">
                  {t("net", { amount: split.netXaf.toLocaleString("fr-FR") })}
                </p>
                <div className="mt-2">
                  <QuotePayinFeeHint
                    laborXaf={labor}
                    worstCaseCm
                    translationKey="clientPayinFeeHint"
                  />
                </div>
              </aside>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-hairline pt-4 sm:flex-row sm:justify-end sm:gap-3 lg:col-span-2">
            <ButtonLink
              href="/technicien/demandes-proches"
              variant="secondary"
              className="sm:min-w-[9rem]"
            >
              {t("cancel")}
            </ButtonLink>
            <Button type="submit" className="sm:min-w-[12rem]" loading={send.isPending}>
              {t("submit")}
            </Button>
          </div>
        </form>
      </Card>

      {detailQ.isError ? (
        <p className="text-sm text-warning" role="status">
          {tNearby("detailError")}
        </p>
      ) : null}
    </div>
  );
}
