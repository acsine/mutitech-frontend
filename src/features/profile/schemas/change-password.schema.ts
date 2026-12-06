import { z } from "zod";

/** Changement de mot de passe en session (AUTH-08 / RG-04). */
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Indiquez votre mot de passe actuel."),
    newPassword: z
      .string()
      .min(8, "Au moins 8 caractères.")
      .max(128, "128 caractères maximum."),
    confirmPassword: z.string().min(1, "Confirmez le nouveau mot de passe."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["confirmPassword"],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "Le nouveau mot de passe doit être différent de l’actuel.",
    path: ["newPassword"],
  });

export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
