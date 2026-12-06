"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { computeQuoteSplit } from "@/lib/commission";
import {
  quoteFormSchema,
  type QuoteFormValues,
} from "@/features/technician-workspace/schemas/quote.schema";
import { useSendQuoteMutation } from "@/features/technician-workspace/hooks/use-send-quote";

export function QuoteComposeSheet({
  open,
  requestId,
  onClose,
  onSent,
}: {
  open: boolean;
  requestId: string;
  onClose: () => void;
  onSent?: () => void;
}) {
  const t = useTranslations("Technician.quote");
  const send = useSendQuoteMutation();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteFormSchema),
    defaultValues: { laborXaf: 5000, partsXaf: 0, delayHours: 2, validityHours: 48 },
  });

  const labor = watch("laborXaf") || 0;
  const parts = watch("partsXaf") || 0;
  const total = Number(labor) + Number(parts);
  const split = computeQuoteSplit(total);

  const onSubmit = handleSubmit(async (values) => {
    await send.mutateAsync({ requestId, values });
    onSent?.();
    onClose();
  });

  return (
    <BottomSheet open={open} title={t("title")} onClose={onClose}>
      <form className="flex flex-col gap-3" onSubmit={onSubmit}>
        <Input
          label={t("labor")}
          type="number"
          inputMode="numeric"
          error={errors.laborXaf?.message}
          {...register("laborXaf")}
        />
        <Input
          label={t("parts")}
          type="number"
          inputMode="numeric"
          error={errors.partsXaf?.message}
          {...register("partsXaf")}
        />
        <Input
          label={t("delay")}
          type="number"
          inputMode="numeric"
          error={errors.delayHours?.message}
          {...register("delayHours")}
        />
        <div
          className="rounded-md bg-brand-surface px-3 py-2 text-sm text-ink-secondary"
          role="status"
          aria-live="polite"
        >
          <p>{t("total", { amount: total.toLocaleString("fr-FR") })}</p>
          <p>
            {t("commission", {
              amount: split.commissionXaf.toLocaleString("fr-FR"),
              rate: split.ratePercent,
            })}
          </p>
          <p className="font-semibold text-ink-primary">
            {t("net", { amount: split.netXaf.toLocaleString("fr-FR") })}
          </p>
        </div>
        <Button type="submit" loading={send.isPending} fullWidth>
          {t("submit")}
        </Button>
      </form>
    </BottomSheet>
  );
}
