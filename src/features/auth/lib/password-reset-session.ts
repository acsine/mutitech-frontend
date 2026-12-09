/** Persistance session du parcours OTP → nouveau mot de passe (navigation / rechargement). */

const STORAGE_KEY = "mt_password_reset_flow";

type Stored = {
  pendingEmail: string;
  resetToken: string;
};

export function readPasswordResetSession(): Stored | null {
  if (typeof sessionStorage === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Stored;
    if (!parsed.pendingEmail || !parsed.resetToken) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writePasswordResetSession(pendingEmail: string, resetToken: string): void {
  if (typeof sessionStorage === "undefined") return;
  const payload: Stored = { pendingEmail, resetToken };
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export function clearPasswordResetSession(): void {
  if (typeof sessionStorage === "undefined") return;
  sessionStorage.removeItem(STORAGE_KEY);
}