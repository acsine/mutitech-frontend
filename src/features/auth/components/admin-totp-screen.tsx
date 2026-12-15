"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { authenticator } from "otplib";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { OtpInput } from "@/components/ui/otp-input";
import { totpConfirmSchema } from "@/features/auth/schemas/auth";
import { bffLogin } from "@/features/auth/api/auth-bff";
import { useAuthFlowStore } from "@/features/auth/store/auth-flow";
import { useSessionStore } from "@/features/auth/store/session";
import { useRouter } from "@/navigation";

function generateBackupCodes(count = 8): string[] {
  const codes: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const bytes = new Uint32Array(2);
    crypto.getRandomValues(bytes);
    codes.push((bytes[0] ?? 0).toString(36).toUpperCase().padStart(6, "0"));
  }
  return codes;
}

export function AdminTotpScreen() {
  const t = useTranslations("Auth");
  const router = useRouter();
  const user = useSessionStore((s) => s.user);
  const secret = useAuthFlowStore((s) => s.totpSetupSecret);
  const setSecret = useAuthFlowStore((s) => s.setTotpSetupSecret);
  const markAck = useAuthFlowStore((s) => s.markAdminTotpAcknowledged);
  const [manualSecret, setManualSecret] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);
  const [finishPending, setFinishPending] = useState(false);
  const [reloginPending, setReloginPending] = useState(false);
  const backupCodes = useMemo(() => generateBackupCodes(), []);

  const activeSecret = secret ?? manualSecret.trim();

  const otpauth = activeSecret
    ? `otpauth://totp/MULTI-TECH:${encodeURIComponent(user?.email ?? "admin")}?secret=${activeSecret}&issuer=MULTI-TECH`
    : null;

  const confirmForm = useForm<{ code: string }>({
    resolver: zodResolver(totpConfirmSchema),
    defaultValues: { code: "" },
  });

  useEffect(() => {
    if (!user) router.replace("/connexion");
  }, [user, router]);

  if (!user) return null;

  const verifyLocal = () => {
    if (!activeSecret) {
      setError(t("totpSecretMissing"));
      return;
    }
    if (!authenticator.check(code, activeSecret)) {
      setError(t("totpInvalid"));
      return;
    }
    setSecret(activeSecret);
    setError(null);
    setVerified(true);
  };

  const finish = confirmForm.handleSubmit(async () => {
    if (!verified || !activeSecret || finishPending) return;
    setError(null);
    setFinishPending(true);
    try {
      markAck();
      router.replace("/admin");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setFinishPending(false);
    }
  });

  const reloginWithTotp = async () => {
    if (!user.email || !activeSecret || reloginPending) return;
    const password = prompt(t("adminReloginPrompt"));
    if (!password) return;
    setReloginPending(true);
    setError(null);
    try {
      await bffLogin({
        email: user.email,
        password,
        totp_code: code,
      });
      markAck();
      router.replace("/admin");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setReloginPending(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full space-y-4"
    >
      <Card className="w-full">
        <h1 className="text-center text-2xl font-bold">{t("totpTitle")}</h1>
        <p className="mt-2 text-center text-sm text-muted">{t("totpSubtitle")}</p>
        {!activeSecret ? (
          <motion.div className="mt-4 space-y-2" layout>
            <Input
              label={t("totpSecretLabel")}
              value={manualSecret}
              onChange={(e) => setManualSecret(e.target.value)}
              hint={t("totpSecretHint")}
            />
          </motion.div>
        ) : null}
        {otpauth ? (
          <div className="mt-6 flex flex-col items-center gap-4">
            <QRCodeSVG
              value={otpauth}
              className="size-[10.5rem] shrink-0"
              aria-label={t("totpQrAlt")}
            />
            <p className="break-all text-center font-mono text-[0.75rem] text-muted">
              {activeSecret}
            </p>
          </div>
        ) : null}
        <div className="mt-6">
          <OtpInput value={code} onChange={setCode} error={error ?? undefined} />
        </div>
        <Button type="button" className="mt-4 w-full" onClick={verifyLocal}>
          {t("totpVerify")}
        </Button>
        {verified ? (
          <div className="mt-6 space-y-3">
            <h2 className="text-[0.9375rem] font-bold">{t("backupCodesTitle")}</h2>
            <p className="text-[0.8125rem] text-muted">{t("backupCodesHint")}</p>
            <ul className="grid grid-cols-2 gap-2 font-mono text-[0.8125rem]">
              {backupCodes.map((c) => (
                <li
                  key={c}
                  className="rounded border border-hairline px-2 py-1 text-center"
                >
                  {c}
                </li>
              ))}
            </ul>
            <Button
              type="button"
              fullWidth
              loading={finishPending}
              onClick={() => void finish()}
            >
              {t("totpContinue")}
            </Button>
            <Button
              type="button"
              variant="secondary"
              fullWidth
              loading={reloginPending}
              disabled={reloginPending}
              onClick={() => void reloginWithTotp()}
            >
              {t("totpRelogin")}
            </Button>
          </div>
        ) : null}
      </Card>
    </motion.div>
  );
}
