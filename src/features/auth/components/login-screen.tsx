"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { AuthFormFrame } from "@/components/layout/auth-form-frame";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { featureFlags } from "@/lib/config/feature-flags";
import { bffLogin, bffOtpRequest } from "@/features/auth/api/auth-bff";
import { loginSchema, type LoginValues } from "@/features/auth/schemas/auth";
import { parseOtpMeta, useAuthFlowStore } from "@/features/auth/store/auth-flow";
import { navigateAfterAuth } from "@/features/auth/lib/navigate-after-auth";
import { resolveAuthNavigationLocale } from "@/lib/i18n/app-locale";
import {
  resolveAfterAuth,
  sanitizeAuthReturnPath,
} from "@/features/auth/lib/post-auth-redirect";
import { useRouter, Link } from "@/navigation";
export function LoginScreen() {
  const t = useTranslations("Auth");
  const locale = useLocale();
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [lockSeconds, setLockSeconds] = useState<number | null>(null);
  const [showTotp, setShowTotp] = useState(false);
  const [otpLoginPending, setOtpLoginPending] = useState(false);
  const setPendingEmail = useAuthFlowStore((s) => s.setPendingEmail);
  const setOtpPurpose = useAuthFlowStore((s) => s.setOtpPurpose);
  const setOtpMeta = useAuthFlowStore((s) => s.setOtpMeta);
  const setReturnTo = useAuthFlowStore((s) => s.setReturnTo);
  const returnTo = useAuthFlowStore((s) => s.returnTo);
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");

  useEffect(() => {
    const safe = sanitizeAuthReturnPath(nextParam);
    if (safe) setReturnTo(safe);
  }, [nextParam, setReturnTo]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", totp_code: undefined },
  });

  const password = watch("password");

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    setLockSeconds(null);
    try {
      const data = await bffLogin({
        email: values.email.trim(),
        password: values.password,
        totp_code: values.totp_code,
      });
      const path = resolveAfterAuth(
        data.user,
        returnTo ?? nextParam,
        {
          adminPasswordChanged: useAuthFlowStore.getState().adminFirstPasswordDone,
          adminTotpAcknowledged: useAuthFlowStore.getState().adminTotpAcknowledged,
        },
      );
      setReturnTo(null);
      navigateAfterAuth(
        path,
        resolveAuthNavigationLocale(data.user.locale, locale),
      );
    } catch (error) {
      const err = error as Error & { status?: number; retryAfterSeconds?: number };
      if (err.status === 503 || err.message.includes("indisponible")) {
        setFormError(t("loginApiUnavailable"));
        return;
      }
      if (err.status === 429) {
        setFormError(
          err.retryAfterSeconds
            ? t("loginRateLimited", {
                seconds: err.retryAfterSeconds,
              })
            : t("loginRateLimitedGeneric"),
        );
        return;
      }
      if (err.status === 423 && err.retryAfterSeconds) {
        setLockSeconds(err.retryAfterSeconds);
        setFormError(
          t("loginLocked", { minutes: Math.ceil(err.retryAfterSeconds / 60) }),
        );
        return;
      }
      if (err.message.toLowerCase().includes("deux facteurs")) {
        setShowTotp(true);
      }
      if (err.message.includes("vérifier votre adresse")) {
        setPendingEmail(values.email.trim());
        setOtpPurpose("verify_email");
        router.push("/verification-email");
        return;
      }
      setFormError(err.message || t("loginError"));
    }
  });

  const requestOtpLogin = async () => {
    const email = watch("email");
    if (!email) {
      setFormError(t("emailRequired"));
      return;
    }
    setOtpLoginPending(true);
    setFormError(null);
    try {
      const body = await bffOtpRequest({ email: email.trim(), purpose: "login" });
      setPendingEmail(email.trim());
      setOtpPurpose("login");
      setOtpMeta(parseOtpMeta(body.otp));
      router.push("/verification-email");
    } catch (error) {
      setFormError((error as Error).message);
    } finally {
      setOtpLoginPending(false);
    }
  };

  const lockLabel = useMemo(() => {
    if (!lockSeconds) return null;
    const min = Math.floor(lockSeconds / 60);
    const sec = lockSeconds % 60;
    return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  }, [lockSeconds]);

  const inscriptionHref = useMemo(() => {
    const safe = sanitizeAuthReturnPath(nextParam) ?? returnTo;
    return safe ? `/inscription?next=${encodeURIComponent(safe)}` : "/inscription";
  }, [nextParam, returnTo]);

  return (
    <motion.div
      className="w-full"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      <AuthFormFrame className="mx-auto w-full max-w-2xl">
        <div className="space-y-3 text-center">
          <h1 className="text-[2.25rem] font-bold leading-snug tracking-tight text-ink-primary sm:text-[2.75rem] lg:text-[3rem]">
            {t("loginTitle")}
          </h1>
          <p className="text-base leading-relaxed text-muted sm:text-[1.0625rem]">
            {t("loginSubtitle")}
          </p>
        </div>
        <form className="mt-8 space-y-5 sm:mt-10" onSubmit={onSubmit} noValidate>
          <Input
            fieldSize="md"
            label={t("emailLabel")}
            type="email"
            autoComplete="email"
            error={errors.email?.message}
            {...register("email")}
          />
          <PasswordInput
            fieldSize="md"
            label={t("passwordLabel")}
            value={password}
            onChange={(v) => setValue("password", v, { shouldValidate: true })}
            error={errors.password?.message}
            autoComplete="current-password"
          />
          {showTotp ? (
            <Input
              fieldSize="md"
              label={t("totpLabel")}
              inputMode="numeric"
              maxLength={6}
              error={errors.totp_code?.message}
              {...register("totp_code")}
            />
          ) : null}
          {formError ? (
            <p className="text-center text-sm text-error sm:text-base" role="alert">
              {formError}
              {lockLabel ? ` (${lockLabel})` : null}
            </p>
          ) : null}
          <div className="flex justify-end">
            <Link
              href="/mot-de-passe-oublie"
              className="min-h-11 inline-flex items-center text-sm font-semibold text-brand-strong sm:text-base"
            >
              {t("forgotLink")}
            </Link>
          </div>
          <Button
            type="submit"
            size="md"
            fullWidth
            loading={isSubmitting}
            disabled={isSubmitting || Boolean(lockSeconds)}
          >
            {t("loginSubmit")}
          </Button>
          {featureFlags.otpLoginEnabled ? (
            <Button
              type="button"
              variant="secondary"
              size="md"
              fullWidth
              loading={otpLoginPending}
              disabled={otpLoginPending}
              onClick={() => void requestOtpLogin()}
            >
              {t("loginOtpCta")}
            </Button>
          ) : null}
        </form>
        <p className="mt-6 text-center text-sm text-muted lg:hidden">
          <Link href="/accueil" className="font-semibold text-brand-strong">
            {t("homeCta")}
          </Link>
        </p>
        <p className="mt-8 text-center text-sm text-muted sm:text-base">
          {t("noAccount")}{" "}
          <Link href={inscriptionHref} className="font-semibold text-brand-strong">
            {t("registerCta")}
          </Link>
        </p>
      </AuthFormFrame>
    </motion.div>
  );
}
