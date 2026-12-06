import { z } from "zod";

export const quoteFormSchema = z.object({
  laborXaf: z.coerce.number().int().min(500, "Montant main-d’œuvre trop faible."),
  partsXaf: z.coerce.number().int().min(0),
  delayHours: z.coerce
    .number()
    .int()
    .min(1, "Indiquez un délai d’au moins 1 heure.")
    .max(720),
  validityHours: z.coerce.number().int().min(1).max(168).default(48),
});

export type QuoteFormValues = z.infer<typeof quoteFormSchema>;
