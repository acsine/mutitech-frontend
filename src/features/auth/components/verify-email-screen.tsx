"use client";

import { motion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { BlockingOverlay } from "@/components/ui/blocking-overlay";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { OtpInput } from "@/components/ui/otp-input";
import { AssistanceCard } from "@/features/auth/components/assistance-card";
import { useCountdown } from "@/features/auth/hooks/use-countdown";
import { maskEmail } from "@/features/auth/lib/mask-email";
import { navigateAfterAuth } from "@/features/auth/lib/navigate-after-auth";
import { resolveAuthNavigationLocale } from "@/lib/i18n/app-locale";
import { resolveAfterAuth } from "@/features/auth/lib/post-auth-redirect";
import { syncTechnicianRegistrationAfterVerify } from "@/features/auth/lib/sync-technician-registration";
import { writeAuthFlash } from "@/features/auth/lib/auth-flash";
import { apiFetch } from "@/lib/api/client";
import { parseReferentialCities } from "@/lib/referential/parse-referential-cities";
import { bffForgotPassword, bffOtpRequest, bffOtpVerify } from "@/features/auth/api/auth-bff";
import { writePasswordResetSession } from "@/features/auth/lib/password-reset-session";
import { parseOtpMeta, useAuthFlowStore } from "@/features/auth/store/auth-flow";
import { PushConsentGate } from "@/features/auth/components/push-consent";
import { useRouter, Link } from "@/navigation";

export function VerifyEmailScreen() {
  const t = useTranslations("Auth");
  const locale = useLocale();
  const router = useRouter();
  const email = useAuthFlowStore((s) => s.pendingEmail);
  const purpose = useAuthFlowStore((s) => s.otpPurpose);
  const meta = useAuthFlowStore((s) => s.otpMeta);
  const setResetToken = useAuthFlowStore((s) => s.setResetToken);
  const setOtpMeta = useAuthFlowStore((s) => s.setOtpMeta);
  const returnTo = useAuthFlowStore((s) => s.returnTo);
  const setReturnTo = useAuthFlowStore((s) => s.setReturnTo);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [attempts, setAttempts] = useState(meta?.maxAttempts ?? 3);
  const [submitPhase, setSubmitPhase] = useState<"idle" | "otp" | "account">("idle");
  const submitting = submitPhase !== "idle";
  const [resendPending, setResendPending] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(false);

  const expiry = useCountdown(meta?.expiresInSeconds ?? 300);
  const resend = useCountdown(meta?.resendAfterSeconds ?? 60, !submitting);

  useEffect(() => {
    if (!email) router.replace("/connexion");
  }, [email, router]);

  const verify = async (value: string) => {
    if (!email || submitting) return;
    if (expiry.expired) {
      setError(t("otpExpired"));
      return;
    }
    if (attempts <= 0) {
      setError(t("otpAttemptsExhausted"));
      return;
    }
    setSubmitPhase("otp");
    setError(null);
    try {
      const data = await bffOtpVerify({ email, purpose, code: value });
      if (purpose === "password_reset" && data.reset_token) {
        setResetToken(data.reset_token);
        writePasswordResetSession(email, data.reset_token);
        router.replace("/reinitialiser-mot-de-passe");
        return;
      }
      if (data.user) {
        const flow = useAuthFlowStore.getState();
        const isTechnicianRegistration =
          data.user.role === "technician" || flow.registerRole === "technician";
        let redirectOverride: string | null = null;
        if (isTechnicianRegistration) {
          setSubmitPhase("account");
          try {
            const citiesRaw = await apiFetch<unknown>("/api/v1/referential/cities");
            const cities = parseReferentialCities(citiesRaw);
            const outcome = await syncTechnicianRegistrationAfterVerify(cities);
            if (outcome.kind === "no_files") {
              writeAuthFlash({
                tone: "info",
                message: t("verifyTechnicianFilesMissing"),
              });
              redirectOverride = "/technicien/candidature";
            } else if (outcome.kind === "partial") {
              writeAuthFlash({ tone: "info", message: outcome.message });
              redirectOverride = "/technicien/candidature";
            }
          } catch (error) {
            const message =
              error instanceof Error ? error.message : t("verifyTechnicianSyncFailed");
            writeAuthFlash({ tone: "error", message });
            redirectOverride = "/technicien/candidature";
          }
        }
        const path =
          redirectOverride ??
          resolveAfterAuth(data.user, returnTo, {
            adminPasswordChanged: flow.adminFirstPasswordDone,
            adminTotpAcknowledged: flow.adminTotpAcknowledged,
          });
        setReturnTo(null);
        setPushEnabled(data.user.role === "client" || data.user.role === "technician");
        navigateAfterAuth(
          path,
          resolveAuthNavigationLocale(data.user?.locale, locale),
        );
        return;
      }
      setSubmitPhase("idle");
    } catch (err) {
      setSubmitPhase("idle");
      setAttempts((a) => Math.max(0, a - 1));
      setError((err as Error).message || t("otpIncorrect"));
      setShakeKey((k) => k + 1);
    }
  };

  const resendCode = async () => {
    if (!email || !resend.expired || resendPending) return;
    setError(null);
    setResendPending(true);
    try {
      const body =
        purpose === "password_reset"
          ? await bffForgotPassword(email)
          : await bffOtpRequest({ email, purpose });
      setOtpMeta(parseOtpMeta(body.otp, meta ?? undefined));
      resend.reset(body.otp ? parseOtpMeta(body.otp).resendAfterSeconds : 60);
      expiry.reset(body.otp ? parseOtpMeta(body.otp).expiresInSeconds : 300);
      setAttempts(meta?.maxAttempts ?? 3);
      setCode("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setResendPending(false);
    }
  };

  if (!email) return null;

  const overlayLabel =
    submitPhase === "account" ? t("verifyAccountSetup") : t("verifyOtpInProgress");
  const overlayDescription =
    submitPhase === "account" ? t("verifyAccountSetupHint") : undefined;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full space-y-3 lg:space-y-4"
    >
      <BlockingOverlay
        open={submitting}
        label={overlayLabel}
        description={overlayDescription}
      />
      <Card className="w-full">
        <h1 className="text-center text-2xl font-bold">{t("verifyTitle")}</h1>
        <p className="mt-2 text-center text-sm text-muted">
          {t("verifySent")}{" "}
          <span className="font-semibold text-ink-primary">{maskEmail(email)}</span>
        </p>
        <p className="mt-2 text-center text-[0.8125rem]">
          <Link href="/inscription" className="font-semibold text-brand-strong">
            {t("modifyEmail")}
          </Link>
        </p>
        <div className="mt-4 lg:mt-6">
          <OtpInput
            value={code}
            onChange={setCode}
            onComplete={(v) => void verify(v)}
            disabled={submitting || attempts <= 0 || expiry.expired}
            error={error ?? undefined}
            expiresInSeconds={expiry.seconds}
            attemptsRemaining={attempts}
            shakeKey={shakeKey}
          />
        </div>
        <Button
          type="button"
          variant="secondary"
          className="mt-4 w-full"
          loading={resendPending}
          disabled={!resend.expired || submitting || resendPending}
          onClick={() => void resendCode()}
        >
          {resend.expired
            ? t("resendCode")
            : t("resendWait", { seconds: resend.seconds })}
        </Button>
        <p className="mt-4 text-center text-[0.75rem] text-muted">{t("antiSpamHint")}</p>
      </Card>
      <AssistanceCard
        title={t("assistTitle")}
        description={t("assistBody")}
        callLabel={t("assistCall")}
        whatsappLabel={t("assistWhatsapp")}
      />
      <PushConsentGate enabled={pushEnabled} />
    </motion.div>
  );
}
