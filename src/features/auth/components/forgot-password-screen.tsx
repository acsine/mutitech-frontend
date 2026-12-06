"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Mail, Shield } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { AuthFormFrame } from "@/components/layout/auth-form-frame";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SAFE_ACCOUNT_MESSAGE } from "@/features/auth/lib/safe-messages";
import { forgotPasswordSchema } from "@/features/auth/schemas/auth";
import { bffForgotPassword } from "@/features/auth/api/auth-bff";
import { parseOtpMeta, useAuthFlowStore } from "@/features/auth/store/auth-flow";
import { Link, useRouter } from "@/navigation";

type ForgotValues = { email: string };

export function ForgotPasswordScreen() {
  const t = useTranslations("Auth");
  const router = useRouter();
  const [success, setSuccess] = useState(false);
  const setPendingEmail = useAuthFlowStore((s) => s.setPendingEmail);
  const setOtpPurpose = useAuthFlowStore((s) => s.setOtpPurpose);
  const setOtpMeta = useAuthFlowStore((s) => s.setOtpMeta);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    const email = values.email.trim();
    const body = await bffForgotPassword(email);
    setSuccess(true);
    setPendingEmail(email);
    setOtpPurpose("password_reset");
    setOtpMeta(parseOtpMeta(body.otp));
    router.push("/verification-email");
  });

  return (
    <motion.div
      className="w-full"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      <AuthFormFrame className="mx-auto w-full max-w-2xl">
        <div className="space-y-3 text-center">
          <h1 className="text-[2rem] font-bold leading-snug tracking-tight text-ink-primary sm:text-[2.5rem] lg:text-[2.75rem]">
            {t("forgotTitle")}
          </h1>
          <p className="text-base leading-relaxed text-muted sm:text-[1.0625rem]">
            {t("forgotSubtitle")}
          </p>
        </div>

        <section
          className="mt-8 rounded-[var(--radius-lg)] border border-hairline bg-surface p-5 sm:p-6"
          aria-labelledby="forgot-how-title"
        >
          <div className="flex items-start gap-3">
            <Mail className="mt-0.5 size-5 shrink-0 text-brand-strong" aria-hidden />
            <div className="min-w-0 space-y-3">
              <h2
                id="forgot-how-title"
                className="text-base font-bold text-ink-primary sm:text-lg"
              >
                {t("forgotHowTitle")}
              </h2>
              <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-ink-secondary sm:text-base">
                <li>{t("forgotStep1")}</li>
                <li>{t("forgotStep2")}</li>
                <li>{t("forgotStep3")}</li>
              </ol>
            </div>
          </div>
          <div className="mt-4 flex items-start gap-3 rounded-[var(--radius-md)] bg-brand-surface px-4 py-3">
            <Shield className="mt-0.5 size-5 shrink-0 text-brand-strong" aria-hidden />
            <p className="text-sm leading-relaxed text-ink-primary sm:text-[0.9375rem]">
              {t("forgotSecurityNote")}
            </p>
          </div>
          <p className="mt-3 text-sm text-muted">{t("forgotSpamHint")}</p>
        </section>

        {success ? (
          <p
            className="mt-6 rounded-[var(--radius-md)] bg-brand-surface px-4 py-3 text-center text-sm text-ink-primary sm:text-base"
            role="status"
          >
            {SAFE_ACCOUNT_MESSAGE}
          </p>
        ) : null}

        <form className="mt-8 space-y-5" onSubmit={onSubmit} noValidate>
          <Input
            fieldSize="md"
            label={t("emailLabel")}
            type="email"
            autoComplete="email"
            error={errors.email?.message}
            {...register("email")}
          />
          <Button type="submit" size="md" fullWidth loading={isSubmitting} disabled={isSubmitting}>
            {t("forgotSubmit")}
          </Button>
        </form>

        <p className="mt-8 text-center text-sm text-muted sm:text-base">
          <Link
            href="/connexion"
            className="min-h-11 inline-flex items-center font-semibold text-brand-strong"
          >
            {t("backToLogin")}
          </Link>
        </p>
      </AuthFormFrame>
    </motion.div>
  );
}