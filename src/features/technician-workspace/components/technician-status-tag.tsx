"use client";

import { useTranslations } from "next-intl";
import { Tag } from "@/components/ui/tag";
import type { TechStatus } from "@/features/technician-workspace/lib/status";
import { technicianProfileStatusTone } from "@/features/technician-workspace/lib/status";

export function TechnicianStatusTag({ status }: { status: string }) {
  const t = useTranslations("Technician.dashboard.statusShort");
  const key = status as TechStatus;
  const label = t(key, { default: status });
  return <Tag tone={technicianProfileStatusTone(status)}>{label}</Tag>;
}
