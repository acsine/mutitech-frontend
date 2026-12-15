/** Statuts technicien alignés backend technicians.constants. */
export const TECH_STATUS = {
  draft: "draft",
  pending: "pending",
  validated: "validated",
  refused: "refused",
  suspended: "suspended",
} as const;

export type TechStatus = (typeof TECH_STATUS)[keyof typeof TECH_STATUS];

export type TechnicianProfileStatusTone = "neutral" | "success" | "warning" | "error";

/** Tons Tag alignés sur le design system (liste admin, fiche technicien). */
export function technicianProfileStatusTone(status: string): TechnicianProfileStatusTone {
  switch (status) {
    case TECH_STATUS.draft:
      return "neutral";
    case TECH_STATUS.pending:
      return "warning";
    case TECH_STATUS.validated:
      return "success";
    case TECH_STATUS.refused:
    case TECH_STATUS.suspended:
      return "error";
    default:
      return "neutral";
  }
}

export function canEditCandidature(status: string): boolean {
  return status === TECH_STATUS.draft || status === TECH_STATUS.refused;
}

/** Zone d’intervention modifiable en brouillon/refus ou après validation (ajustement géoloc). */
export function canEditServiceZone(status: string): boolean {
  return canEditCandidature(status) || status === TECH_STATUS.validated;
}

export function canReceiveNearby(status: string): boolean {
  return status === TECH_STATUS.validated;
}

const CANDIDATURE_WORKSPACE_PREFIXES = ["/technicien/statut", "/technicien/candidature"] as const;

/** Accès opérationnel (missions, portefeuille, demandes proches…). */
export function hasOperationalTechnicianAccess(status: string): boolean {
  return status === TECH_STATUS.validated;
}

/** Routes autorisées selon le statut dossier (RG modération). */
export function canAccessTechnicianWorkspaceRoute(pathname: string, status: string): boolean {
  const base = (pathname.replace(/^\/(fr|en)/, "").split("?")[0] ?? pathname).replace(
    /\/$/,
    "",
  ) || "/";
  if (hasOperationalTechnicianAccess(status)) return true;
  if (status === TECH_STATUS.draft || status === TECH_STATUS.refused) {
    return CANDIDATURE_WORKSPACE_PREFIXES.some(
      (prefix) => base === prefix || base.startsWith(`${prefix}/`),
    );
  }
  return base === "/technicien/statut";
}

export const MISSION_ACTIVE = new Set([
  "accepted",
  "en_route",
  "in_progress",
  "completed",
  "confirmed",
]);
