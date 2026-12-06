import { describe, expect, it } from "vitest";
import { buildDeclareHref } from "@/features/client-journey/lib/declare-entry";

describe("buildDeclareHref", () => {
  it("redirige les visiteurs vers la connexion avec retour", () => {
    expect(buildDeclareHref({ authenticated: false })).toBe(
      "/connexion?next=%2Fdeclarer",
    );
    expect(buildDeclareHref({ authenticated: false, specialtyId: "plomberie" })).toBe(
      "/connexion?next=%2Fdeclarer%3Fspecialty%3Dplomberie",
    );
  });

  it("envoie les clients connectés vers le formulaire", () => {
    expect(buildDeclareHref({ authenticated: true, specialtyId: "electricite" })).toBe(
      "/declarer?specialty=electricite",
    );
  });
});