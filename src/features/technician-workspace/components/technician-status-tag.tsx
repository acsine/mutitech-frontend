import { Tag } from "@/components/ui/tag";
import type { TechStatus } from "@/features/technician-workspace/lib/status";

const labels: Record<TechStatus, string> = {
  draft: "Brouillon",
  pending: "En attente",
  validated: "Validé",
  refused: "Refusé",
  suspended: "Suspendu",
};

const tones: Record<TechStatus, "neutral" | "success" | "warning" | "error"> = {
  draft: "neutral",
  pending: "warning",
  validated: "success",
  refused: "error",
  suspended: "error",
};

export function TechnicianStatusTag({ status }: { status: string }) {
  const key = status as TechStatus;
  const label = labels[key] ?? status;
  const tone = tones[key] ?? "neutral";
  return <Tag tone={tone}>{label}</Tag>;
}
