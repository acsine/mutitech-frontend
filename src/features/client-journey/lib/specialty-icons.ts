import type { LucideIcon } from "lucide-react";
import { Cpu, Droplets, Phone, Snowflake, Wrench, Zap } from "lucide-react";

/** Icônes par spécialité pilote pour la landing (lucide uniquement). */
export function specialtyIcon(id: string): LucideIcon {
  const map: Record<string, LucideIcon> = {
    electricite: Zap,
    plomberie: Droplets,
    "froid-clim": Snowflake,
    electromenager: Wrench,
    informatique: Cpu,
    telephonie: Phone,
    mecanique: Wrench,
  };
  return map[id] ?? Wrench;
}
