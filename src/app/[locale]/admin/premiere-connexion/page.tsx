import { AuthShell } from "@/components/layout/auth-shell";
import { AdminFirstPasswordScreen } from "@/features/auth/components/admin-first-password-screen";

export default function AdminPremiereConnexionPage() {
  return (
    <AuthShell>
      <AdminFirstPasswordScreen />
    </AuthShell>
  );
}
