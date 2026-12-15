import { describe, expect, it } from "vitest";
import { districtsForCityId } from "@/lib/referential/cameroon-districts";

describe("districtsForCityId", () => {
  it("retourne les quartiers connus de Douala", () => {
    const list = districtsForCityId("douala");
    expect(list).toContain("Akwa");
    expect(list.length).toBeGreaterThan(5);
  });

  it("liste les quartiers de Ngaoundéré (1er et 2e arrondissements)", () => {
    const list = districtsForCityId("ngaoundere");
    expect(list).toContain("Sabongari I");
    expect(list).toContain("Bali");
    expect(list.length).toBeGreaterThanOrEqual(60);
  });

  it("retourne des quartiers génériques pour une ville sans liste détaillée", () => {
    const list = districtsForCityId("ambam");
    expect(list).toContain("Centre-ville");
  });

  it("résout une ville API par libellé (uuid + nom Douala)", () => {
    const list = districtsForCityId(
      "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11",
      "Douala",
    );
    expect(list).toContain("Akwa");
    expect(list.length).toBeGreaterThan(10);
  });
});