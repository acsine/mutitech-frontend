import { extractCameroonNationalDigits } from "@/lib/phone/cameroon-phone";

export const PAYIN_NETWORK_MTN_CM = "mtn_cm" as const;
export const PAYIN_NETWORK_ORANGE_CM = "orange_cm" as const;

export type PayinNetworkCode = typeof PAYIN_NETWORK_MTN_CM | typeof PAYIN_NETWORK_ORANGE_CM;

/** Déduction indicative MTN / Orange (alignée backend payin_network.py). */
export function inferCameroonPayinNetwork(phone: string): PayinNetworkCode | null {
  const national = extractCameroonNationalDigits(phone);
  if (national.length !== 9) return null;
  const prefix2 = national.slice(0, 2);
  const prefix3 = national.slice(0, 3);
  if (prefix2 === "69" || ["655", "656", "657", "658", "659"].includes(prefix3)) {
    return PAYIN_NETWORK_ORANGE_CM;
  }
  if (prefix2 === "67" || prefix2 === "68" || ["650", "651", "652", "653", "654"].includes(prefix3)) {
    return PAYIN_NETWORK_MTN_CM;
  }
  return null;
}