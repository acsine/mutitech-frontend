import type { SessionUser } from "@/features/auth/store/session";
import { homePathForRole, isAdminRole } from "@/features/auth/lib/roles";

/** Redirection après authentification réussie (inclut onboarding admin). */
export function resolvePostAuthPath(
  user: SessionUser,
  opts?: { adminTotpAcknowledged?: boolean; adminPasswordChanged?: boolean },
): string {
  if (user.must_change_password) {
    if (isAdminRole(user.role)) {
      return "/admin/premiere-connexion";
    }
    return "/profil/securite?obligatoire=1";
  }
  if (
    isAdminRole(user.role) &&
    opts?.adminPasswordChanged &&
    !opts.adminTotpAcknowledged
  ) {
    return "/admin/totp";
  }
  return homePathForRole(user.role);
}
