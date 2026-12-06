import { describe, expect, it } from "vitest";
import { joinDistrict, splitDistrict } from "./district";

describe("district helpers", () => {
  it("reassemble quartier et repère", () => {
    expect(joinDistrict("Akwa", "Rue des Palmiers")).toBe("Akwa, Rue des Palmiers");
  });

  it("scinde le champ district API", () => {
    expect(splitDistrict("Bastos, derrière le camp")).toEqual({
      neighborhood: "Bastos",
      landmark: "derrière le camp",
    });
  });
});
