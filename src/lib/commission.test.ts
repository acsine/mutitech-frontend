import { describe, expect, it } from "vitest";
import { computeQuoteSplit } from "@/lib/commission";

describe("computeQuoteSplit", () => {
  it("aligne l’arrondi commission sur le backend", () => {
    const { commissionXaf, netXaf } = computeQuoteSplit(10_000);
    expect(commissionXaf).toBe(1000);
    expect(netXaf).toBe(9000);
    expect(commissionXaf + netXaf).toBe(10_000);
  });
});
