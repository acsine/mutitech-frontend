import type { QueryClient } from "@tanstack/react-query";
import { clientJourneyKeys } from "@/features/client-journey/api/keys";
import type { NotificationItem } from "@/features/notifications/api/parse";

function pickRequestId(data: Record<string, unknown>): string | null {
  for (const key of ["request_id", "requestId"]) {
    const value = data[key];
    if (typeof value === "string" && value.length > 0) return value;
  }
  return null;
}

/** Recharge le paiement client après notification in-app / SSE (webhook PSP traité côté API). */
export function invalidateClientPaymentOnNotification(
  qc: QueryClient,
  item: NotificationItem,
): void {
  if (!item.notification_type.includes("paiement.")) return;
  const requestId = pickRequestId(item.data_json ?? {});
  if (requestId) {
    void qc.invalidateQueries({ queryKey: clientJourneyKeys.payment(requestId) });
    void qc.invalidateQueries({ queryKey: clientJourneyKeys.request(requestId) });
    void qc.invalidateQueries({ queryKey: clientJourneyKeys.missionForRequest(requestId) });
    return;
  }
  void qc.invalidateQueries({ queryKey: clientJourneyKeys.all });
}