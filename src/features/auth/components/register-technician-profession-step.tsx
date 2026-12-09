"use client";

import { Controller, type Control, type FieldErrors } from "react-hook-form";
import { useTranslations } from "next-intl";
import { BoundedIntegerInput } from "@/components/ui/bounded-integer-input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import type { RegisterTechnicianValues } from "@/features/auth/schemas/auth";
import { usePublicSpecialtiesQuery } from "@/features/auth/hooks/use-public-referential";

type Props = {
  control: Control<RegisterTechnicianValues>;
  errors: FieldErrors<RegisterTechnicianValues>;
  register: ReturnType<
    typeof import("react-hook-form").useForm<RegisterTechnicianValues>
  >["register"];
};

export function RegisterTechnicianProfessionStep({ control, errors, register }: Props) {
  const t = useTranslations("Auth");
  const specialtiesQ = usePublicSpecialtiesQuery();
  const specialties = specialtiesQ.data ?? [];

  return (
    <div className="space-y-5">
      <Card className="border-brand-tint/50 bg-brand-surface/40 p-4 text-sm text-ink-secondary">
        <p>{t("registerTechnicianProfessionHint")}</p>
      </Card>

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-ink-primary">
          {t("registerSpecialtiesLabel")}
        </legend>
        <Controller
          control={control}
          name="specialtyIds"
          render={({ field }) => (
            <ul className="grid gap-2 sm:grid-cols-2">
              {specialties.map((spec) => {
                const checked = field.value?.includes(spec.id) ?? false;
                return (
                  <li key={spec.id}>
                    <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-[var(--radius-md)] border border-hairline bg-canvas px-3 py-2 text-sm has-[:checked]:border-brand-strong has-[:checked]:bg-brand-surface">
                      <input
                        type="checkbox"
                        className="size-5 shrink-0"
                        checked={checked}
                        onChange={(e) => {
                          const next = new Set(field.value ?? []);
                          if (e.target.checked) next.add(spec.id);
                          else next.delete(spec.id);
                          field.onChange([...next]);
                        }}
                      />
                      <span>{spec.label}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
        />
        {errors.specialtyIds ? (
          <p className="text-[0.75rem] text-error">{errors.specialtyIds.message}</p>
        ) : null}
      </fieldset>

      <Controller
        control={control}
        name="yearsExperience"
        render={({ field }) => (
          <BoundedIntegerInput
            fieldSize="lg"
            label={t("registerYearsExperienceLabel")}
            min={0}
            max={60}
            error={errors.yearsExperience?.message}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
          />
        )}
      />

      <Textarea
        label={t("registerBioLabel")}
        hint={t("registerBioHint")}
        error={errors.bio?.message}
        rows={3}
        {...register("bio")}
      />

    </div>
  );
}