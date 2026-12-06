import { AuthShell } from "@/components/layout/auth-shell";
import { ForgotPasswordScreen } from "@/features/auth/components/forgot-password-screen";

export default function MotDePasseOubliePage() {
  return (
    <AuthShell formMaxWidth="panel" verticalAlign="center">
      <ForgotPasswordScreen />
    </AuthShell>
  );
}
