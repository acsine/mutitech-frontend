"use client";

import { useEffect } from "react";
import { useRouter } from "@/navigation";
import { homePathForRole, isClientRole } from "@/features/auth/lib/roles";
import { useSessionStore } from "@/features/auth/store/session";

/**
 * Garde les écrans réservés aux clients : redirige les autres rôles et expose un flag
 * pour désactiver les requêtes API client tant que la session n'est pas un client.
 */
export function useClientOnlyAccess(): {
  canAccess: boolean;
  isSessionPending: boolean;
} {
  const router = useRouter();
  const user = useSessionStore((s) => s.user);

  const isSessionPending = user === null;
  const canAccess = user !== null && isClientRole(user.role);

  useEffect(() => {
    if (!user || isClientRole(user.role)) return;
    router.replace(homePathForRole(user.role));
  }, [router, user]);

  return { canAccess, isSessionPending };
}