"use client";

import { useTranslations } from "next-intl";
import { Plus, Trash2 } from "lucide-react";
import type {
  FieldArrayWithId,
  UseFieldArrayAppend,
  UseFieldArrayRemove,
  UseFormRegister,
} from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { QuoteFormValues } from "@/features/technician-workspace/schemas/quote.schema";

export function QuotePartsLinesField({
  fields,
  register,
  append,
  remove,
  partsTotal,
  lineErrors,
}: {
  fields: FieldArrayWithId<QuoteFormValues, "partsLines", "id">[];
  register: UseFormRegister<QuoteFormValues>;
  append: UseFieldArrayAppend<QuoteFormValues, "partsLines">;
  remove: UseFieldArrayRemove;
  partsTotal: number;
  lineErrors?: string;
}) {
  const t = useTranslations("Technician.quote");

  return (
    <fieldset className="min-w-0 max-w-full space-y-3 rounded-[var(--radius-lg)] border border-hairline bg-canvas px-4 py-3">
      <legend className="px-1 text-sm font-semibold text-ink-primary">{t("partsSection")}</legend>
      <p className="text-xs leading-relaxed text-muted">{t("partsHint")}</p>
      <ul className="space-y-2">
        {fields.map((field, index) => (
          <li key={field.id} className="flex flex-col gap-2 sm:flex-row sm:items-start">
            <Input
              className="sm:flex-1"
              label={t("partLabel", { n: index + 1 })}
              error={undefined}
              {...register(`partsLines.${index}.label` as const)}
            />
            <div className="flex gap-2 sm:w-40">
              <Input
                className="w-full"
                label={t("partAmount")}
                type="number"
                inputMode="numeric"
                {...register(`partsLines.${index}.amountXaf` as const)}
              />
              <Button
                type="button"
                variant="secondary"
                className="mt-7 shrink-0 px-3"
                disabled={fields.length <= 1}
                aria-label={t("removePartLine")}
                onClick={() => remove(index)}
              >
                <Trash2 className="size-4" aria-hidden />
              </Button>
            </div>
          </li>
        ))}
      </ul>
      {lineErrors ? <p className="text-[12px] text-error">{lineErrors}</p> : null}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          type="button"
          variant="secondary"
          disabled={fields.length >= 20}
          onClick={() => append({ label: "", amountXaf: 0 })}
        >
          <Plus className="size-4" aria-hidden />
          {t("addPartLine")}
        </Button>
        <p className="text-sm font-semibold text-ink-primary">
          {t("partsSubtotal", { amount: partsTotal.toLocaleString("fr-FR") })}
        </p>
      </div>
    </fieldset>
  );
}