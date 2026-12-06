/** Statuts demande/mission alignés backend requests.constants. */

export const REQUEST_STATUS = {
  open: "open",
  matching: "matching",
  quoteSent: "quote_sent",
  cancelled: "cancelled",
  expired: "expired",
} as const;

export const QUOTE_STATUS = {
  sent: "sent",
  accepted: "accepted",
  refused: "refused",
  negotiating: "negotiating",
  expired: "expired",
} as const;

export const MISSION_STATUS = {
  accepted: "accepted",
  enRoute: "en_route",
  inProgress: "in_progress",
  completed: "completed",
  confirmed: "confirmed",
  closed: "closed",
  inDispute: "in_dispute",
  cancelled: "cancelled",
} as const;

export const PAYMENT_STATUS = {
  draft: "draft",
  pending: "pending",
  awaitingProvider: "awaiting_provider",
  confirmed: "confirmed",
  held: "held",
  released: "released",
  failed: "failed",
  refunded: "refunded",
  cancelled: "cancelled",
} as const;

export const MISSION_TIMELINE_ORDER = [
  MISSION_STATUS.accepted,
  MISSION_STATUS.enRoute,
  MISSION_STATUS.inProgress,
  MISSION_STATUS.completed,
  MISSION_STATUS.confirmed,
  MISSION_STATUS.closed,
] as const;
