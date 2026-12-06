import type { LucideIcon } from "lucide-react";
import {
  Droplets,
  Microwave,
  Monitor,
  Smartphone,
  Snowflake,
  Wrench,
  Zap,
} from "lucide-react";
import type { PILOT_SPECIALTIES } from "@/lib/referential/pilot-specialties";

type SpecialtyId = (typeof PILOT_SPECIALTIES)[number]["id"];

/** Icônes métier pour le choix de catégorie (déclaration invitée). */
export const DECLARATION_SPECIALTY_ICONS: Record<SpecialtyId, LucideIcon> = {
  electricite: Zap,
  plomberie: Droplets,
  "froid-clim": Snowflake,
  electromenager: Microwave,
  informatique: Monitor,
  telephonie: Smartphone,
  mecanique: Wrench,
};