/** Règles affichées pour la politique RG-04 (miroir backend). */
export function buildPasswordRules(password: string, email?: string | null) {
  const emailPrefix = email?.split("@")[0]?.toLowerCase() ?? "";
  const containsEmail =
    emailPrefix.length >= 3 && password.toLowerCase().includes(emailPrefix);
  return [
    {
      id: "length",
      label: "Au moins 8 caractères",
      ok: password.length >= 8 && password.length <= 128,
    },
    {
      id: "email",
      label: "Ne contient pas votre identifiant e-mail",
      ok: password.length === 0 || !containsEmail,
    },
  ];
}
