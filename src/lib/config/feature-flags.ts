import { z } from "zod";

const flagsSchema = z.object({
  NEXT_PUBLIC_AUTH_OTP_LOGIN_ENABLED: z
    .enum(["true", "false"])
    .default("true")
    .transform((v) => v === "true"),
});

const parsed = flagsSchema.parse({
  NEXT_PUBLIC_AUTH_OTP_LOGIN_ENABLED: process.env.NEXT_PUBLIC_AUTH_OTP_LOGIN_ENABLED,
});

/** Drapeaux produit exposés au client (aucune logique métier ici). */
export const featureFlags = {
  /** Connexion par code e-mail (purpose login) — masqué si l'offre n'est pas activée. */
  otpLoginEnabled: parsed.NEXT_PUBLIC_AUTH_OTP_LOGIN_ENABLED,
};
