import { AuthShell } from "@/components/layout/auth-shell";
import { RegisterScreen } from "@/features/auth/components/register-screen";

export default function InscriptionPage() {
  return (
    <AuthShell formMaxWidth="panel">
      <RegisterScreen />
    </AuthShell>
  );
}
