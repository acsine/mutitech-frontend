import type { PasswordRule } from "@/components/ui/password-input";

const WEAK_SAMPLE = new Set([
  "password",
  "12345678",
  "qwerty123",
  "multitech",
  "azerty123",
]);

/** Règles alignées sur RG-04 (backend). */
export function buildPasswordRules(password: string, email?: string): PasswordRule[] {
  const lower = password.toLowerCase();
  const emailLocal = email?.split("@")[0]?.toLowerCase() ?? "";
  const containsEmail =
    emailLocal.length >= 3 && lower.includes(emailLocal) && emailLocal.length > 0;

  return [
    {
      id: "length",
      label: "Au moins 8 caractères",
      ok: password.length >= 8,
    },
    {
      id: "max",
      label: "128 caractères maximum",
      ok: password.length <= 128,
    },
    {
      id: "common",
      label: "Mot de passe non trivial",
      ok: password.length > 0 && !WEAK_SAMPLE.has(lower),
    },
    {
      id: "email",
      label: "Sans votre identifiant e-mail",
      ok: !containsEmail,
    },
  ];
}

export function passwordMeetsPolicy(password: string, email?: string): boolean {
  return buildPasswordRules(password, email).every((rule) => rule.ok);
}
