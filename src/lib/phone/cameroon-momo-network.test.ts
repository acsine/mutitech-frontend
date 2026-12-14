import { describe, expect, it } from "vitest";
import {
  inferCameroonPayinNetwork,
  PAYIN_NETWORK_MTN_CM,
  PAYIN_NETWORK_ORANGE_CM,
} from "@/lib/phone/cameroon-momo-network";

describe("inferCameroonPayinNetwork", () => {
  it("détecte MTN et Orange", () => {
    expect(inferCameroonPayinNetwork("+237 677 88 90 63")).toBe(PAYIN_NETWORK_MTN_CM);
    expect(inferCameroonPayinNetwork("699123456")).toBe(PAYIN_NETWORK_ORANGE_CM);
    expect(inferCameroonPayinNetwork("655123456")).toBe(PAYIN_NETWORK_ORANGE_CM);
  });

  it("retourne null si incomplet", () => {
    expect(inferCameroonPayinNetwork("677")).toBeNull();
  });
});