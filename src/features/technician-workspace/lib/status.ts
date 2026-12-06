/** Statuts technicien alignés backend technicians.constants. */
export const TECH_STATUS = {
  draft: "draft",
  pending: "pending",
  validated: "validated",
  refused: "refused",
  suspended: "suspended",
} as const;

export type TechStatus = (typeof TECH_STATUS)[keyof typeof TECH_STATUS];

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

export const MISSION_ACTIVE = new Set([
  "accepted",
  "en_route",
  "in_progress",
  "completed",
  "confirmed",
]);
