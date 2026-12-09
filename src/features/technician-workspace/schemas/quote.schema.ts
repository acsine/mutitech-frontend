import { z } from "zod";

/** Montant XAF depuis un champ formulaire (évite la concaténation de chaînes dans les totaux). */
export function coerceAmountXaf(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.trunc(value);
  }
  if (typeof value === "string") {
    const normalized = value.trim().replace(/\s/g, "").replace(",", ".");
    if (!normalized) return 0;
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? Math.trunc(parsed) : 0;
  }
  return 0;
}

const quotePartLineSchema = z.object({
  label: z.string().max(120),
  amountXaf: z.coerce.number().int().min(0),
});

export const quoteFormSchema = z
  .object({
    technicianMessage: z
      .string()
      .min(40, "Décrivez votre diagnostic et l’intervention (40 caractères minimum).")
      .max(4000),
    laborXaf: z.coerce.number().int().min(500, "Montant main-d’œuvre trop faible."),
    partsLines: z.array(quotePartLineSchema).max(20),
    delayHours: z.coerce
      .number()
      .int()
      .min(1, "Indiquez un délai d’au moins 1 heure.")
      .max(720),
    validityHours: z.coerce.number().int().min(1).max(168).default(48),
    warrantyDays: z.coerce.number().int().min(0).max(730).default(30),
    travelIncluded: z.boolean().default(true),
  })
  .superRefine((data, ctx) => {
    const normalized = data.partsLines
      .map((line) => ({
        label: line.label.trim(),
        amountXaf: line.amountXaf,
      }))
      .filter((line) => line.label.length > 0 || line.amountXaf > 0);

    const sum = normalized.reduce((acc, line) => acc + line.amountXaf, 0);

    normalized.forEach((line, index) => {
      if (line.amountXaf > 0 && line.label.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["partsLines", index, "label"],
          message: "Précisez le libellé de la ligne.",
        });
      }
    });

    if (sum > 0) {
      for (const line of normalized) {
        if (line.label.length >= 2 && line.amountXaf <= 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["partsLines"],
            message: "Chaque ligne de pièces doit avoir un montant positif.",
          });
          break;
        }
      }
    }
  });

export type QuoteFormValues = z.infer<typeof quoteFormSchema>;

export function buildQuotePartsPayload(
  lines: Array<{ label: string; amountXaf: unknown }>,
) {
  const breakdown = lines
    .map((line) => ({
      label: line.label.trim(),
      amountXaf: coerceAmountXaf(line.amountXaf),
    }))
    .filter((line) => line.label.length >= 2 && line.amountXaf > 0);

  const partsXaf = breakdown.reduce((acc, line) => acc + line.amountXaf, 0);

  return {
    parts_xaf: partsXaf,
    parts_breakdown: breakdown.map((line) => ({
      label: line.label,
      amount_xaf: line.amountXaf,
    })),
  };
}