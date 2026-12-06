"use client";

import { useTranslations } from "next-intl";
import { motion, useReducedMotion } from "framer-motion";
import { AlertCircle, ArrowRight } from "lucide-react";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { ButtonLink } from "@/components/ui/button-link";
import { Card } from "@/components/ui/card";
import { Header } from "@/components/ui/header";
import { TechnicianStatusTag } from "./technician-status-tag";
import { TechnicianQueryState } from "./technician-query-state";
import { useTechnicianProfileQuery } from "@/features/technician-workspace/hooks/use-technician-profile";
import {
  canEditCandidature,
  canReceiveNearby,
  TECH_STATUS,
} from "@/features/technician-workspace/lib/status";

export function ApplicationStatusScreen() {
  const t = useTranslations("Technician.status");
  const reduced = useReducedMotion();
  const query = useTechnicianProfileQuery();
  const profile = query.data;

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduced ? 0 : 0.2 }}
      className="mx-auto flex w-full max-w-5xl flex-col gap-4"
    >
      <Header
        title={t("title")}
        subtitle={t("subtitle")}
        className="rounded-[var(--radius-lg)] border border-hairline lg:mb-2"
      />
      <TechnicianQueryState
        isLoading={query.isLoading}
        isError={query.isError}
        errorMessage={query.error instanceof Error ? query.error.message : undefined}
        onRetry={() => void query.refetch()}
      >
        {profile ? (
          <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[1fr_minmax(14rem,16rem)] lg:items-start lg:gap-6">
            <Card className="flex flex-col gap-4 p-4 lg:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-ink-primary lg:text-base">
                  {profile.display_name}
                </p>
                <TechnicianStatusTag status={profile.status} />
              </div>
              {profile.status === TECH_STATUS.refused && profile.refusal_reason ? (
                <p
                  className="flex items-start gap-2 rounded-md bg-error-bg px-3 py-2 text-sm text-error"
                  role="alert"
                >
                  <AlertCircle className="size-4 shrink-0" aria-hidden />
                  {profile.refusal_reason}
                </p>
              ) : null}
              {profile.status === TECH_STATUS.suspended && profile.refusal_reason ? (
                <p className="text-sm text-muted" role="status">
                  {profile.refusal_reason}
                </p>
              ) : null}
              {profile.submitted_at ? (
                <p className="text-[13px] text-muted">
                  {t("submittedAt", {
                    date: new Date(profile.submitted_at).toLocaleString("fr-FR"),
                  })}
                </p>
              ) : null}
              <div className="flex flex-col gap-2">
                {canEditCandidature(profile.status) ? (
                  <ButtonLink href="/technicien/candidature" fullWidth className="gap-2">
                    {profile.status === TECH_STATUS.refused
                      ? t("ctaFix")
                      : t("ctaContinue")}
                    <ArrowRight className="size-4" aria-hidden />
                  </ButtonLink>
                ) : null}
                {canReceiveNearby(profile.status) ? (
                  <ButtonLink
                    href="/technicien/demandes-proches"
                    fullWidth
                    variant="secondary"
                  >
                    {t("ctaNearby")}
                  </ButtonLink>
                ) : null}
                {profile.status === TECH_STATUS.pending ? (
                  <p className="text-sm text-muted lg:hidden">{t("pendingHint")}</p>
                ) : null}
              </div>
            </Card>
            <Card className="hidden flex-col gap-2 p-4 text-sm text-muted lg:flex lg:p-5">
              <p className="font-semibold text-ink-primary">{t("nextStepsTitle")}</p>
              {profile.status === TECH_STATUS.pending ? (
                <p>{t("pendingHint")}</p>
              ) : null}
              {canEditCandidature(profile.status) ? (
                <p>
                  {profile.status === TECH_STATUS.refused
                    ? t("nextStepsRefused")
                    : t("nextStepsDraft")}
                </p>
              ) : null}
              {canReceiveNearby(profile.status) ? <p>{t("nextStepsValidated")}</p> : null}
            </Card>
          </div>
        ) : null}
      </TechnicianQueryState>
      <LogoutButton className="w-full justify-center lg:hidden" variant="ghost" />
    </motion.div>
  );
}
