/** Chemin canonique du formulaire de déclaration (protégé — client connecté). */
export const DECLARE_PATH = "/declarer";

/**
 * URL vers la déclaration ou la connexion avec retour post-auth.
 * RG : toute nouvelle demande est liée au compte client (liste /demandes).
 */
export function buildDeclareHref(options?: {
  specialtyId?: string;
  authenticated: boolean;
}): string {
  const declare =
    options?.specialtyId && options.specialtyId.length > 0
      ? `${DECLARE_PATH}?specialty=${encodeURIComponent(options.specialtyId)}`
      : DECLARE_PATH;
  if (options?.authenticated) {
    return declare;
  }
  return `/connexion?next=${encodeURIComponent(declare)}`;
}