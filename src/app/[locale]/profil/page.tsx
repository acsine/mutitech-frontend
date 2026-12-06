"use client";

import { useTranslations } from "next-intl";
import { ProfileHub, ProfileQueryState, useProfileQuery } from "@/features/profile";
import { PageTransition } from "@/components/layout/page-transition";

export default function ProfilPage() {
  const t = useTranslations("Profile");
  const profileQuery = useProfileQuery();

  return (
    <PageTransition>
      <div className="w-full space-y-6">
        <header>
          <h1 className="text-xl font-bold lg:text-2xl">{t("hubTitle")}</h1>
          <p className="mt-1 text-sm text-muted">{t("hubSubtitle")}</p>
        </header>
        <ProfileQueryState
          isLoading={profileQuery.isLoading}
          isError={profileQuery.isError}
          errorMessage={
            profileQuery.error instanceof Error ? profileQuery.error.message : undefined
          }
          onRetry={() => void profileQuery.refetch()}
        >
          {profileQuery.data ? <ProfileHub profile={profileQuery.data} /> : null}
        </ProfileQueryState>
      </div>
    </PageTransition>
  );
}
