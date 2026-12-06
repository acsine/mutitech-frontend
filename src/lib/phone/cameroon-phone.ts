const COUNTRY_CODE = "237";
const NATIONAL_LENGTH = 9;

/** Chiffres du numéro national (sans indicatif), 9 positions max. */
export function extractCameroonNationalDigits(value: string): string {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith(COUNTRY_CODE)) {
    digits = digits.slice(COUNTRY_CODE.length);
  }
  return digits.slice(0, NATIONAL_LENGTH);
}

export type CameroonPhoneIssue = "required" | "incomplete" | "invalid";

/** Règle alignée déclaration invitée : mobile/fixe camerounais à 9 chiffres (2 ou 6–9 en tête). */
export function getCameroonPhoneIssue(value: string): CameroonPhoneIssue | null {
  const national = extractCameroonNationalDigits(value);
  if (national.length === 0) return "required";
  if (national.length < NATIONAL_LENGTH) return "incomplete";
  if (!/^[26-9]\d{8}$/.test(national)) return "invalid";
  return null;
}

/**
 * Masque de saisie : +237 XXX XX XX XX (ne conserve que les chiffres saisis).
 */
export function formatCameroonPhoneInput(raw: string): string {
  const national = extractCameroonNationalDigits(raw);
  if (!national) return "";

  const segments: string[] = ["+237", national.slice(0, 3)];
  if (national.length > 3) segments.push(national.slice(3, 5));
  if (national.length > 5) segments.push(national.slice(5, 7));
  if (national.length > 7) segments.push(national.slice(7, 9));
  return segments.join(" ");
}

/** Format API (+237XXXXXXXXX). */
export function normalizeCameroonPhoneForApi(value: string): string {
  const national = extractCameroonNationalDigits(value);
  return `+${COUNTRY_CODE}${national}`;
}