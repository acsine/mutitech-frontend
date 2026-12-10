"use client";

import { usePathname, useRouter } from "@/navigation";
import { useEffect } from "react";
import { isAdminRole } from "@/features/auth/lib/roles";
import { useSessionStore } from "@/features/auth/store/session";

const ALLOWED_PREFIXES = [
  "/profil/securite",
  "/connexion",
  "/admin/premiere-connexion",
  "/admin/totp",
  "/verification-email",
];

/** Redirige vers le changement de mot de passe obligatoire (client / technicien). */
export function MustChangePasswordGate() {
  const router = useRouter();
  const pathname = usePathname();
  const user = useSessionStore((s) => s.user);

  useEffect(() => {
    if (!user?.must_change_password) return;
    if (isAdminRole(user.role)) return;
    const base = pathname.replace(/^\/(fr|en)/, "") || pathname;
    if (ALLOWED_PREFIXES.some((p) => base === p || base.startsWith(`${p}/`))) return;
    router.replace("/profil/securite?obligatoire=1");
  }, [pathname, router, user]);

  return null;
}