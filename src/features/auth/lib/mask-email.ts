/** Masque une adresse e-mail pour l'affichage OTP (ex. j***@gmail.com). */
export function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return email;
  const visible = local.slice(0, 1);
  const masked =
    local.length <= 2
      ? `${visible}*`
      : `${visible}${"*".repeat(Math.min(local.length - 1, 4))}`;
  return `${masked}@${domain}`;
}
