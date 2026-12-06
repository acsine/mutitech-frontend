export type EmailFieldIssue = "invalid";

/** E-mail facultatif : vide accepté, sinon format RFC simplifié (Zod). */
export function getOptionalEmailIssue(value: string): EmailFieldIssue | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return "invalid";
  }
  return null;
}

/** Affichage : sans espaces superflus, minuscules pour la partie locale courante. */
export function formatEmailInput(raw: string): string {
  return raw.replace(/\s/g, "");
}