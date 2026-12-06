const STORAGE_KEY = "mt-client-contact-phone";

/** Téléphone saisi à l'inscription — l'API auth ne le persist pas encore. */
export function saveClientContactPhone(phone: string): void {
  if (typeof window === "undefined") return;
  const trimmed = phone.trim();
  if (!trimmed) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, trimmed);
  } catch {
    /* quota / mode privé */
  }
}

export function readClientContactPhone(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value?.trim() ? value : null;
  } catch {
    return null;
  }
}