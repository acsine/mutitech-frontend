const STORAGE_KEY = "mt_auth_flash";

export type AuthFlashMessage = {
  tone: "success" | "error" | "info";
  message: string;
};

/** Message affiché une fois après rechargement post-authentification. */
export function writeAuthFlash(payload: AuthFlashMessage): void {
  if (typeof sessionStorage === "undefined") return;
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export function consumeAuthFlash(): AuthFlashMessage | null {
  if (typeof sessionStorage === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(STORAGE_KEY);
    const parsed = JSON.parse(raw) as AuthFlashMessage;
    if (!parsed.message || !parsed.tone) return null;
    return parsed;
  } catch {
    return null;
  }
}