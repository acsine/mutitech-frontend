import { z } from "zod";
import {
  getCameroonPhoneIssue,
  normalizeCameroonPhoneForApi,
} from "@/lib/phone/cameroon-phone";

/** Schéma Zod partagé : saisie masquée +237 XXX XX XX XX, sortie API compacte. */
export const cameroonPhoneFieldSchema = z
  .string()
  .superRefine((value, ctx) => {
    const issue = getCameroonPhoneIssue(value);
    if (issue === "required") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Indiquez votre numéro de téléphone.",
      });
      return;
    }
    if (issue === "incomplete") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Le numéro doit comporter 9 chiffres après +237.",
      });
      return;
    }
    if (issue === "invalid") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Numéro camerounais invalide (commence par 2 ou 6–9).",
      });
    }
  })
  .transform((value) => normalizeCameroonPhoneForApi(value));