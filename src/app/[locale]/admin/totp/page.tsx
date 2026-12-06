import { AuthShell } from "@/components/layout/auth-shell";
import { AdminTotpScreen } from "@/features/auth/components/admin-totp-screen";

export default function AdminTotpPage() {
  return (
    <AuthShell>
      <AdminTotpScreen />
    </AuthShell>
  );
}
