import { AuthShell } from "@/components/layout/auth-shell";
import { ResetPasswordScreen } from "@/features/auth/components/reset-password-screen";

export default function ReinitialiserMotDePassePage() {
  return (
    <AuthShell>
      <ResetPasswordScreen />
    </AuthShell>
  );
}
