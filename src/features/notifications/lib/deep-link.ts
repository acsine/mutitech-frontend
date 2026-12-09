import type { NotificationItem } from "@/features/notifications/api/parse";

function pickString(data: Record<string, unknown>, keys: string[]): string | null {
  for (const key of keys) {
    const value = data[key];
    if (typeof value === "string" && value.length > 0) return value;
  }
  return null;
}

/** Résout un lien interne à partir du type et des données push/centre. */
export function notificationHref(item: NotificationItem): string | null {
  const data = item.data_json ?? {};
  const conversationId = pickString(data, ["conversation_id", "conversationId"]);
  const requestId = pickString(data, ["request_id", "requestId"]);
  const missionId = pickString(data, ["mission_id", "missionId"]);
  const reviewId = pickString(data, ["review_id", "reviewId"]);

  if (item.notification_type.startsWith("message.")) {
    if (conversationId) return `/messages/${conversationId}`;
    if (requestId) return `/messages?request=${requestId}`;
    return "/messages";
  }
  if (
    item.notification_type.includes("avis") ||
    item.notification_type.includes("review")
  ) {
    if (missionId) return `/avis/nouveau/${missionId}`;
    return "/technicien/avis";
  }
  if (
    item.notification_type.includes("geo.") ||
    item.notification_type.includes("demande.nouvelle")
  ) {
    if (requestId) return `/technicien/demandes-proches`;
  }
  if (item.notification_type.includes("paiement.")) {
    if (missionId) return `/technicien/missions/${missionId}`;
    if (requestId) return `/demandes/${requestId}/paiement`;
  }
  if (requestId && item.notification_type.includes("devis.")) {
    return `/demandes/${requestId}`;
  }
  if (requestId) return `/demandes/${requestId}`;
  if (missionId) return `/technicien/missions/${missionId}`;
  if (reviewId) return "/technicien/avis";
  return null;
}
