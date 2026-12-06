"use client";

import { useSessionStore } from "@/features/auth/store/session";
import { buildDeclareHref } from "@/features/client-journey/lib/declare-entry";

/** Lien « déclarer » selon session (connexion si visiteur). */
export function useDeclareHref(specialtyId?: string): string {
  const user = useSessionStore((s) => s.user);
  const authenticated = Boolean(user?.role === "client");
  return buildDeclareHref({ specialtyId, authenticated });
}