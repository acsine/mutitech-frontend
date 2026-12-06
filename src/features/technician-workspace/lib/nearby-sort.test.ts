import { describe, expect, it } from "vitest";
import { sortNearbyRequests } from "./nearby-sort";
import type { NearbyRequest } from "@/features/technician-workspace/api/parse";

const sample: NearbyRequest[] = [
  {
    request_id: "a",
    specialty_id: "plomberie",
    urgency: "low",
    status: "open",
    distance_m: 3000,
    estimated_minutes: 20,
    location: { latitude: 1, longitude: 1, obfuscated: true },
  },
  {
    request_id: "b",
    specialty_id: "electricite",
    urgency: "critical",
    status: "open",
    distance_m: 5000,
    estimated_minutes: 10,
    location: { latitude: 2, longitude: 2, obfuscated: true },
  },
];

describe("sortNearbyRequests", () => {
  it("trie par distance", () => {
    const sorted = sortNearbyRequests(sample, "distance");
    expect(sorted[0]?.request_id).toBe("a");
  });

  it("priorise l’urgence", () => {
    const sorted = sortNearbyRequests(sample, "urgency");
    expect(sorted[0]?.request_id).toBe("b");
  });
});
