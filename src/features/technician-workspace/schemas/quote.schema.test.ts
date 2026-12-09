import { describe, expect, it } from "vitest";
import { buildQuotePartsPayload, coerceAmountXaf } from "./quote.schema";

describe("coerceAmountXaf", () => {
  it("additionne des montants chaînes sans concaténer", () => {
    const payload = buildQuotePartsPayload([
      { label: "gaz", amountXaf: "1000" },
      { label: "compresseur", amountXaf: "10000" },
    ]);
    expect(payload.parts_xaf).toBe(11000);
  });

  it("convertit la main-d’œuvre saisie en nombre", () => {
    expect(coerceAmountXaf("5000")).toBe(5000);
    expect(coerceAmountXaf(5000)).toBe(5000);
  });
});