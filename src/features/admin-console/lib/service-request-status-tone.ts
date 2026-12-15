import type { TagTone } from "@/components/ui/tag";

/** Tons pour les statuts de demande (alignés suivi client). */
export function serviceRequestStatusTone(status: string): TagTone {
  switch (status) {
    case "open":
      return "brand";
    case "matching":
      return "trust";
    case "quote_sent":
      return "success";
    case "expired":
      return "warning";
    case "cancelled":
      return "error";
    default:
      return "neutral";
  }
}