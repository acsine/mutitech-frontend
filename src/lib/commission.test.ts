import { describe, expect, it } from "vitest";
import { computeLaborCommissionSplit, computeQuoteSplit } from "@/lib/commission";

describe("computeQuoteSplit", () => {
  it("aligne l’arrondi commission sur le backend", () => {
    const { commissionXaf, netXaf } = computeQuoteSplit(10_000);
    expect(commissionXaf).toBe(1000);
    expect(netXaf).toBe(9000);
    expect(commissionXaf + netXaf).toBe(10_000);
  });
});

describe("computeLaborCommissionSplit", () => {
  it("ne prend que la main-d’œuvre comme base", () => {
    const { commissionXaf, netXaf } = computeLaborCommissionSplit(25_000);
    expect(commissionXaf).toBe(2500);
    expect(netXaf).toBe(22_500);
  });
});
