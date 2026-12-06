import { describe, expect, it } from "vitest";
import { buildBreadcrumbPlan } from "./breadcrumb-routes";

describe("buildBreadcrumbPlan", () => {
  it("masque l’accueil seul", () => {
    expect(buildBreadcrumbPlan("/accueil").crumbs).toEqual([]);
  });

  it("trace une fiche demande client", () => {
    const plan = buildBreadcrumbPlan("/demandes/abc-def/devis");
    expect(plan.crumbs.map((c) => c.labelKey)).toEqual([
      "home",
      "requests",
      "detail",
      "quotes",
    ]);
  });

  it("trace l’administration", () => {
    const plan = buildBreadcrumbPlan("/admin/demandes/item-id");
    expect(plan.crumbs[0]?.labelKey).toBe("admin");
    expect(plan.crumbs.at(-1)?.labelKey).toBe("detail");
  });
});