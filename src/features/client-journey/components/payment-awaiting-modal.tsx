"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";

export type PaymentAwaitingModalPhase = "waiting" | "success" | "failed";

/** Modale pendant la vérification PSP (webhook + verify côté backend). */
export function PaymentAwaitingModal({
  open,
  phase,
  providerStatus,
  providerSyncedAt,
  onClose,
}: {
  open: boolean;
  phase: PaymentAwaitingModalPhase;
  providerStatus?: string | null;
  providerSyncedAt?: string | null;
  onClose: () => void;
}) {
  const t = useTranslations("ClientJourney.payment");

  useEffect(() => {
    if (!open || typeof document === "undefined") return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  const title =
    phase === "success"
      ? t("awaitingModalSuccessTitle")
      : phase === "failed"
        ? t("awaitingModalFailedTitle")
        : t("awaitingModalTitle");

  const dismissible = phase !== "waiting";

  return (
    <BottomSheet
      open={open}
      title={title}
      dismissible={dismissible}
      onClose={onClose}
      closeLabel={t("awaitingModalClose")}
      footer={
        dismissible ? (
          <Button type="button" fullWidth onClick={onClose}>
            {t("awaitingModalClose")}
          </Button>
        ) : null
      }
    >
      <div className="flex flex-col items-center gap-4 py-2 text-center" role="status" aria-live="polite">
        {phase === "waiting" ? (
          <Loader2 className="size-12 animate-spin text-brand-strong" aria-hidden />
        ) : null}
        {phase === "success" ? (
          <CheckCircle2 className="size-12 text-success" aria-hidden />
        ) : null}
        {phase === "failed" ? (
          <XCircle className="size-12 text-error" aria-hidden />
        ) : null}
        <p className="text-base text-ink-primary">
          {phase === "success"
            ? t("awaitingModalSuccessBody")
            : phase === "failed"
              ? t("awaitingModalFailedBody")
              : t("awaitingModalBody")}
        </p>
        {phase === "waiting" ? (
          <>
            <p className="text-sm text-muted">{t("awaitingModalHint")}</p>
            {providerStatus ? (
              <p className="text-sm font-medium text-ink-primary">
                {t("providerOperatorStatus", { status: providerStatus })}
              </p>
            ) : null}
            {providerSyncedAt ? (
              <p className="text-xs text-muted">
                {t("providerVerifiedAt", { at: providerSyncedAt })}
              </p>
            ) : null}
          </>
        ) : null}
      </div>
    </BottomSheet>
  );
}