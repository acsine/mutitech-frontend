import { describe, expect, it } from "vitest";
import {
  extractCameroonNationalDigits,
  formatCameroonPhoneInput,
  getCameroonPhoneIssue,
  normalizeCameroonPhoneForApi,
} from "@/lib/phone/cameroon-phone";

describe("cameroon-phone", () => {
  it("formate la saisie progressive", () => {
    expect(formatCameroonPhoneInput("677889063")).toBe("+237 677 88 90 63");
    expect(formatCameroonPhoneInput("+237677889063")).toBe("+237 677 88 90 63");
  });

  it("valide un numéro camerounais à 9 chiffres", () => {
    expect(getCameroonPhoneIssue("+237 677 88 90 63")).toBeNull();
    expect(getCameroonPhoneIssue("677889")).toBe("incomplete");
    expect(getCameroonPhoneIssue("177889063")).toBe("invalid");
  });

  it("normalise pour l’API", () => {
    expect(normalizeCameroonPhoneForApi("+237 677 88 90 63")).toBe("+237677889063");
    expect(extractCameroonNationalDigits("677 88 90")).toBe("6778890");
  });
});