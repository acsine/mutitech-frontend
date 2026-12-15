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
import { changePasswordSchema } from "@/features/auth/schemas/auth";
import { bffChangePassword } from "@/features/auth/api/auth-bff";
import { useSessionStore } from "@/features/auth/store/session";
import { useAuthFlowStore } from "@/features/auth/store/auth-flow";
import { useRouter } from "@/navigation";

type ChangeForm = {
  current_password: string;
  new_password: string;
  confirm_password: string;
  email: string;
};

export function AdminFirstPasswordScreen() {
  const t = useTranslations("Auth");
  const router = useRouter();
  const user = useSessionStore((s) => s.user);
  const markAdminPasswordChanged = useAuthFlowStore((s) => s.markAdminPasswordChanged);
  const [error, setError] = useState<string | null>(null);

  const {
    handleSubmit,
    watch,
    setValue,
    formState: { isSubmitting },
  } = useForm<ChangeForm>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      current_password: "",
      new_password: "",
      confirm_password: "",
      email: user?.email ?? "",
    },
  });

  const newPassword = watch("new_password");

  useEffect(() => {
    if (!user) router.replace("/connexion");
  }, [user, router]);

  if (!user) return null;

  const onSubmit = handleSubmit(async (values) => {
    setError(null);
    try {
      await bffChangePassword({
        current_password: values.current_password,
        new_password: values.new_password,
      });
      markAdminPasswordChanged();
      router.replace("/admin/totp");
    } catch (err) {
      setError((err as Error).message);
    }
  });

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="w-full">
        <h1 className="text-center text-2xl font-bold">{t("adminPasswordTitle")}</h1>
        <p className="mt-2 text-center text-sm text-muted">
          {t("adminPasswordSubtitle")}
        </p>
        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <PasswordInput
            label={t("adminCurrentPassword")}
            value={watch("current_password")}
            onChange={(v) => setValue("current_password", v)}
            autoComplete="current-password"
          />
          <PasswordInput
            label={t("adminNewPassword")}
            value={newPassword}
            onChange={(v) => setValue("new_password", v, { shouldValidate: true })}
            rules={buildPasswordRules(newPassword, user.email)}
            autoComplete="new-password"
          />
          <PasswordInput
            label={t("confirmPasswordLabel")}
            value={watch("confirm_password")}
            onChange={(v) => setValue("confirm_password", v, { shouldValidate: true })}
            autoComplete="new-password"
          />
          {error ? (
            <p className="text-[0.8125rem] text-error" role="alert">
              {error}
            </p>
          ) : null}
          <Button type="submit" fullWidth loading={isSubmitting} disabled={isSubmitting}>
            {t("adminPasswordSubmit")}
          </Button>
        </form>
      </Card>
    </motion.div>
  );
}
