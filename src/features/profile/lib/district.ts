/** Découpe le champ `district` API en quartier et repère d’accès. */
export function splitDistrict(district: string | null | undefined): {
  neighborhood: string;
  landmark: string;
} {
  if (!district?.trim()) {
    return { neighborhood: "", landmark: "" };
  }
  const parts = district
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length <= 1) {
    return { neighborhood: parts[0] ?? "", landmark: "" };
  }
  return {
    neighborhood: parts[0] ?? "",
    landmark: parts.slice(1).join(", "),
  };
}

/** Assemble quartier et repère pour l’API. */
export function joinDistrict(neighborhood: string, landmark: string): string {
  const base = neighborhood.trim();
  const mark = landmark.trim();
  if (!mark) return base;
  return `${base}, ${mark}`;
}
