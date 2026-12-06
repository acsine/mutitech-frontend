import { AuthShell } from "@/components/layout/auth-shell";
import { VerifyEmailScreen } from "@/features/auth/components/verify-email-screen";

export default function VerificationEmailPage() {
  return (
    <AuthShell>
      <VerifyEmailScreen />
    </AuthShell>
  );
}
