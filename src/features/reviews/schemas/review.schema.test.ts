import { describe, expect, it } from "vitest";
import { reviewCreateSchema } from "@/features/reviews/schemas/review.schema";

describe("reviewCreateSchema", () => {
  it("refuse une note hors plage", () => {
    const result = reviewCreateSchema.safeParse({ rating: 0 });
    expect(result.success).toBe(false);
  });

  it("valide un avis minimal", () => {
    const result = reviewCreateSchema.safeParse({ rating: 4 });
    expect(result.success).toBe(true);
  });
});

/** Règle RG6 côté UI : mission non clôturée. */
export function canSubmitReview(missionStatus: string): boolean {
  return missionStatus === "closed";
}

describe("canSubmitReview", () => {
  it("refuse l’avis avant clôture", () => {
    expect(canSubmitReview("completed")).toBe(false);
    expect(canSubmitReview("closed")).toBe(true);
  });
});
