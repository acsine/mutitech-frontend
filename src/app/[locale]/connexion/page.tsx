import { AuthShell } from "@/components/layout/auth-shell";
import { LoginScreen } from "@/features/auth/components/login-screen";

export default function ConnexionPage() {
  return (
    <AuthShell formMaxWidth="panel">
      <LoginScreen />
    </AuthShell>
  );
}
