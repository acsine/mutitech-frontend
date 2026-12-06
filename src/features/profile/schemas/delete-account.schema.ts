import { z } from "zod";

/** Suppression de compte avec confirmation mot de passe (AUTH-18). */
export const deleteAccountSchema = z.object({
  password: z.string().min(1, "Indiquez votre mot de passe pour confirmer."),
  acknowledge: z.boolean().refine((value) => value, {
    message: "Vous devez confirmer la demande de suppression.",
  }),
});

export type DeleteAccountValues = z.infer<typeof deleteAccountSchema>;
