"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PasswordInput } from "@/components/ui/password-input";
import { buildPasswordRules } from "@/features/auth/lib/password-rules";
import { resetPasswordSchema } from "@/features/auth/schemas/auth";
import { bffResetPassword } from "@/features/auth/api/auth-bff";
import {
  clearPasswordResetSession,
  readPasswordResetSession,
} from "@/features/auth/lib/password-reset-session";
import { useAuthFlowStore } from "@/features/auth/store/auth-flow";
import { useRouter, Link } from "@/navigation";

type ResetForm = {
  password: string;
  confirmPassword: string;
  email: string;
};

export function ResetPasswordScreen() {
  const t = useTranslations("Auth");
  const router = useRouter();
  const storeEmail = useAuthFlowStore((s) => s.pendingEmail);
  const storeToken = useAuthFlowStore((s) => s.resetToken);
  const setPendingEmail = useAuthFlowStore((s) => s.setPendingEmail);
  const setResetToken = useAuthFlowStore((s) => s.setResetToken);
  const [error, setError] = useState<string | null>(null);
  const [sessionBackup] = useState(() => readPasswordResetSession());
  const email = storeEmail ?? sessionBackup?.pendingEmail ?? null;
  const resetToken = storeToken ?? sessionBackup?.resetToken ?? null;

  const {
    handleSubmit,
    watch,
    setValue,
    formState: { isSubmitting },
  } = useForm<ResetForm>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "", email: email ?? "" },
  });

  useEffect(() => {
    if (sessionBackup && (!storeEmail || !storeToken)) {
      setPendingEmail(sessionBackup.pendingEmail);
      setResetToken(sessionBackup.resetToken);
    }
  }, [sessionBackup, setPendingEmail, setResetToken, storeEmail, storeToken]);

  useEffect(() => {
    if (!email || !resetToken) router.replace("/mot-de-passe-oublie");
  }, [email, resetToken, router]);

  const password = watch("password");

  const onSubmit = handleSubmit(async (values) => {
    if (!email || !resetToken) return;
    setError(null);
    try {
      await bffResetPassword({
        email,
        reset_token: resetToken,
        new_password: values.password,
      });
      clearPasswordResetSession();
      useAuthFlowStore.getState().setResetToken(null);
      router.replace("/connexion");
    } catch (err) {
      setError((err as Error).message);
    }
  });

  if (!email || !resetToken) return null;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="w-full">
        <h1 className="text-center text-2xl font-bold">{t("resetTitle")}</h1>
        <p className="mt-2 text-center text-sm text-muted">{t("resetSubtitle")}</p>
        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <PasswordInput
            label={t("passwordLabel")}
            value={password}
            onChange={(v) => setValue("password", v, { shouldValidate: true })}
            rules={buildPasswordRules(password, email)}
            autoComplete="new-password"
          />
          <PasswordInput
            label={t("confirmPasswordLabel")}
            value={watch("confirmPassword")}
            onChange={(v) => setValue("confirmPassword", v, { shouldValidate: true })}
            autoComplete="new-password"
          />
          {error ? (
            <p className="text-[0.8125rem] text-error" role="alert">
              {error}
            </p>
          ) : null}
          <Button type="submit" fullWidth loading={isSubmitting} disabled={isSubmitting}>
            {t("resetSubmit")}
          </Button>
        </form>
        <p className="mt-6 text-center text-[0.8125rem]">
          <Link href="/connexion" className="font-semibold text-brand-strong">
            {t("backToLogin")}
          </Link>
        </p>
      </Card>
    </motion.div>
  );
}
