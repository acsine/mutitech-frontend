import { describe, expect, it } from "vitest";
import { groupSessionsByDevice } from "./group-sessions";

describe("groupSessionsByDevice", () => {
  it("fusionne les jetons du même appareil", () => {
    const grouped = groupSessionsByDevice(
      [
        {
          id: "s1",
          device_id: "dev-a",
          device_label: "Edge",
          platform: "web",
          created_at: "2026-12-04T10:00:00Z",
          expires_at: "2027-01-01T00:00:00Z",
        },
        {
          id: "s2",
          device_id: "dev-a",
          device_label: "Edge",
          platform: "web",
          created_at: "2026-12-04T19:00:00Z",
          expires_at: "2027-01-01T00:00:00Z",
        },
      ],
      "dev-a",
    );
    expect(grouped).toHaveLength(1);
    expect(grouped[0]?.session_ids).toEqual(["s1", "s2"]);
    expect(grouped[0]?.is_current).toBe(true);
    expect(grouped[0]?.last_active_at).toBe("2026-12-04T19:00:00Z");
  });
});