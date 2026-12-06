import { z } from "zod";

/** Formulaire d’édition du profil (AUTH-10), aligné sur `UpdateProfileRequest`. */
export const editProfileSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Le nom doit comporter au moins 2 caractères.")
    .max(100, "Le nom ne peut pas dépasser 100 caractères."),
  city: z.string().trim().min(1, "Sélectionnez ou indiquez une ville."),
  neighborhood: z
    .string()
    .trim()
    .min(2, "Indiquez votre quartier.")
    .max(80, "Quartier trop long."),
  landmark: z
    .string()
    .trim()
    .max(120, "Repère trop long.")
    .optional()
    .or(z.literal("")),
  locale: z.enum(["fr", "en"]),
});

export type EditProfileValues = z.infer<typeof editProfileSchema>;
