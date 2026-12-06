"use client";

import type { ReactNode } from "react";
import { ClientShell } from "@/features/client-journey/components/client-shell";

/** Espace profil client : même coque que l’accueil (nav bureau + mobile). */
export default function ProfilLayout({ children }: { children: ReactNode }) {
  return <ClientShell>{children}</ClientShell>;
}