"use client";

import { useTranslations } from "next-intl";
import { Tag } from "@/components/ui/tag";
import { serviceRequestStatusTone } from "@/features/admin-console/lib/service-request-status-tone";

export function ServiceRequestStatusTag({ status }: { status: string }) {
  const t = useTranslations("Admin.requests");
  const label =
    {
      open: t("statusOpen"),
      matching: t("statusMatching"),
      quote_sent: t("statusQuoteSent"),
      cancelled: t("statusCancelled"),
      expired: t("statusExpired"),
    }[status] ?? status;
  return <Tag tone={serviceRequestStatusTone(status)}>{label}</Tag>;
}