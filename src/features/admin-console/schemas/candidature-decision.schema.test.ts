import { describe, expect, it } from "vitest";
import { candidatureDecisionSchema } from "./candidature-decision.schema";

describe("candidatureDecisionSchema", () => {
  it("refuse un motif trop court", () => {
    const parsed = candidatureDecisionSchema.safeParse({
      decision: "refuse",
      reason: "ab",
    });
    expect(parsed.success).toBe(false);
  });

  it("accepte un motif conforme", () => {
    const parsed = candidatureDecisionSchema.safeParse({
      decision: "validate",
      reason: "Dossier complet.",
    });
    expect(parsed.success).toBe(true);
  });
});
