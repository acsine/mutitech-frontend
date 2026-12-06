import { describe, expect, it } from "vitest";
import {
  homePathForRole,
  isAdminRole,
  isClientRole,
  scopeFromPath,
} from "@/features/auth/lib/roles";

describe("gardes de routes", () => {
  it("détecte les périmètres protégés", () => {
    expect(scopeFromPath("/demandes")).toBe("client");
    expect(scopeFromPath("/accueil")).toBe("public");
    expect(scopeFromPath("/declarer")).toBe("client");
    expect(scopeFromPath("/admin/utilisateurs")).toBe("admin");
    expect(scopeFromPath("/admin/candidatures")).toBe("admin");
    expect(scopeFromPath("/connexion")).toBe("auth");
    expect(scopeFromPath("/admin/premiere-connexion")).toBe("auth");
    expect(scopeFromPath("/technicien/missions")).toBe("technician");
  });

  it("redirige les rôles vers l'accueil métier", () => {
    expect(homePathForRole("admin_moderator")).toBe("/admin");
    expect(isAdminRole("admin_principal")).toBe(true);
    expect(homePathForRole("client")).toBe("/accueil");
    expect(homePathForRole("technician")).toBe("/technicien");
  });

  it("identifie le rôle client", () => {
    expect(isClientRole("client")).toBe(true);
    expect(isClientRole("technician")).toBe(false);
  });
});
