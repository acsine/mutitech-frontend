"use client";

import { useTranslations } from "next-intl";
import { ShieldCheck } from "lucide-react";
import { Header } from "@/components/ui/header";
import { Card } from "@/components/ui/card";
import { TechnicianQueryState } from "./technician-query-state";
import { useOwnPublicProfileQuery } from "@/features/technician-workspace/hooks/use-public-profile";
import { useTechnicianProfileQuery } from "@/features/technician-workspace/hooks/use-technician-profile";
import { useSpecialtiesQuery } from "@/features/technician-workspace/hooks/use-specialties-query";
import { resolveSpecialtyLabels } from "@/lib/referential/specialty-display";
import { TECH_STATUS } from "@/features/technician-workspace/lib/status";
import Link from "next/link";

export function PublicProfileScreen() {
  const t = useTranslations("Technician.publicProfile");
  const profileQ = useTechnicianProfileQuery();
  const publicQ = useOwnPublicProfileQuery();
  const specsQ = useSpecialtiesQuery();

  const isValidated = profileQ.data?.status === TECH_STATUS.validated;
  const specMap = new Map((specsQ.data ?? []).map((s) => [s.id, s.label]));

  return (
    <div className="flex flex-col gap-4">
      <Header title={t("title")} subtitle={t("subtitle")} />
      {!isValidated ? (
        <Card className="p-4 text-sm text-muted">
          {t("notPublic")}{" "}
          <Link href="/technicien/statut" className="font-semibold text-trust">
            {t("statusLink")}
          </Link>
        </Card>
      ) : null}
      <TechnicianQueryState
        isLoading={publicQ.isLoading || profileQ.isLoading}
        isError={publicQ.isError}
        errorMessage={
          publicQ.error instanceof Error ? publicQ.error.message : undefined
        }
        onRetry={() => void publicQ.refetch()}
      >
        {publicQ.data ? (
          <div className="lg:grid lg:grid-cols-[minmax(17rem,20rem)_1fr] lg:gap-6">
            <Card className="flex flex-col gap-3 p-4 lg:p-6">
              <p className="text-lg font-bold text-ink-primary lg:text-xl">
                {publicQ.data.display_name}
              </p>
              <p className="inline-flex items-center gap-1 text-sm text-trust">
                <ShieldCheck className="size-4" aria-hidden />
                {t("verified")}
              </p>
              <p className="text-sm text-muted">
                {t("rating", {
                  value: publicQ.data.average_rating.toFixed(1),
                  years: publicQ.data.years_experience,
                })}
              </p>
            </Card>
            <Card className="flex flex-col gap-3 p-4 lg:p-6">
              <p className="text-sm font-semibold text-ink-primary">{t("specialtiesTitle")}</p>
              <ul className="flex flex-wrap gap-2">
                {resolveSpecialtyLabels(publicQ.data, specMap).map((spec) => (
                  <li
                    key={spec.id}
                    className="rounded-full bg-brand-surface px-2.5 py-1 text-[12px] font-semibold text-brand-strong"
                  >
                    {spec.label}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        ) : null}
      </TechnicianQueryState>
    </div>
  );
}
