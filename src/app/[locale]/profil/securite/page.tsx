"use client";

import { useTranslations } from "next-intl";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { Card } from "@/components/ui/card";
import { ChangePasswordForm, ProfileScreen, SessionsPanel } from "@/features/profile";

export default function ProfilSecuritePage() {
  const t = useTranslations("Profile");

  return (
    <ProfileScreen title={t("securityPageTitle")} backLabel={t("back")} layout="wide">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:items-start xl:grid-cols-[22rem_1fr] xl:gap-10">
        <section className="space-y-3 lg:sticky lg:top-24">
          <h2 className="text-base font-semibold text-ink-primary">{t("passwordSection")}</h2>
          <p className="text-sm text-muted">{t("securityPasswordLead")}</p>
          <ChangePasswordForm />
        </section>

        <div className="flex min-w-0 flex-col gap-8">
          <section className="space-y-3">
            <div>
              <h2 className="text-base font-semibold text-ink-primary">{t("sessionsSection")}</h2>
              <p className="mt-1 text-sm text-muted">{t("sessionsSectionLead")}</p>
            </div>
            <SessionsPanel />
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-semibold text-ink-primary">{t("logoutSection")}</h2>
            <Card className="flex flex-col gap-4 border-hairline p-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-xl text-sm text-muted">{t("logoutSectionLead")}</p>
              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                <LogoutButton className="w-full sm:w-auto" />
                <LogoutButton scope="all" variant="ghost" className="w-full sm:w-auto" />
              </div>
            </Card>
          </section>
        </div>
      </div>
    </ProfileScreen>
  );
}