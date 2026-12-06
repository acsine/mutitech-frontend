import { z } from "zod";

export const reviewCreateSchema = z.object({
  rating: z.number().int().min(1, "Choisissez une note entre 1 et 5.").max(5),
  comment: z
    .string()
    .trim()
    .max(2000, "Commentaire trop long (2 000 caractères max).")
    .optional(),
  photoFileIds: z.array(z.string().uuid()).max(5).optional(),
});

export type ReviewCreateValues = z.infer<typeof reviewCreateSchema>;

export const technicianResponseSchema = z.object({
  response: z
    .string()
    .trim()
    .min(5, "Réponse trop courte.")
    .max(2000, "Réponse trop longue."),
});

export const reviewReportSchema = z.object({
  reason: z.string().trim().min(10, "Décrivez le motif (10 caractères min).").max(500),
});
