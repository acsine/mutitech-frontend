/** Segments d’URL → clés i18n (`Breadcrumb.*`). */

const SEGMENT_LABEL_KEYS: Record<string, string> = {
  accueil: "home",
  demandes: "requests",
  devis: "quotes",
  paiement: "payment",
  declarer: "declare",
  techniciens: "technicians",
  technicien: "technicianSpace",
  profil: "profile",
  modifier: "edit",
  securite: "security",
  notifications: "notifications",
  supprimer: "deleteAccount",
  messages: "messages",
  admin: "admin",
  candidatures: "candidatures",
  utilisateurs: "users",
  retraits: "withdrawals",
  litiges: "disputes",
  moderation: "moderation",
  parametres: "settings",
  journal: "audit",
  kpi: "kpi",
  administrateurs: "admins",
  missions: "missions",
  "demandes-proches": "nearby",
  portefeuille: "wallet",
  zone: "zone",
  statut: "status",
  candidature: "application",
  "profil-public": "publicProfile",
  avis: "reviews",
  suivi: "tracking",
  nouveau: "newReview",
  design: "design",
  bienvenue: "welcome",
  connexion: "login",
  inscription: "register",
};

const HIDDEN_PREFIXES = [
  "/connexion",
  "/inscription",
  "/verification-email",
  "/mot-de-passe-oublie",
  "/reinitialiser-mot-de-passe",
  "/admin/totp",
  "/admin/premiere-connexion",
  "/auth",
] as const;

export type BreadcrumbPlan = {
  crumbs: { href: string; labelKey: string }[];
};

function isOpaqueSegment(segment: string): boolean {
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(segment)) {
    return true;
  }
  if (/^[A-Z0-9]{8,12}$/.test(segment)) {
    return true;
  }
  return false;
}

/**
 * Construit le fil d’Ariane à partir du chemin i18n (sans locale).
 * Retourne une liste vide si la page ne doit pas afficher de fil (accueil seul, auth).
 */
export function buildBreadcrumbPlan(pathname: string): BreadcrumbPlan {
  const normalized = pathname.split("?")[0]?.replace(/\/$/, "") || "";
  if (!normalized || normalized === "/accueil") {
    return { crumbs: [] };
  }
  if (HIDDEN_PREFIXES.some((prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`))) {
    return { crumbs: [] };
  }

  const segments = normalized.split("/").filter(Boolean);
  if (segments.length === 0) {
    return { crumbs: [] };
  }

  const head = segments[0];
  const area =
    head === "admin" ? "admin" : head === "technicien" ? "technician" : "client";

  const rootHref =
    area === "admin" ? "/admin" : area === "technician" ? "/technicien" : "/accueil";
  const rootKey =
    area === "admin" ? "admin" : area === "technician" ? "technicianSpace" : "home";

  if (segments.length === 1 && (head === "admin" || head === "technicien" || head === "accueil")) {
    return { crumbs: [] };
  }

  const crumbs: { href: string; labelKey: string }[] = [{ href: rootHref, labelKey: rootKey }];

  let accumulated = "";
  for (let index = 0; index < segments.length; index += 1) {
    const segment = segments[index]!;
    accumulated += `/${segment}`;

    if (index === 0 && (segment === "admin" || segment === "technicien" || segment === "accueil")) {
      continue;
    }

    const labelKey = isOpaqueSegment(segment)
      ? "detail"
      : (SEGMENT_LABEL_KEYS[segment] ?? "detail");

    crumbs.push({ href: accumulated, labelKey });
  }

  return crumbs.length >= 2 ? { crumbs } : { crumbs: [] };
}