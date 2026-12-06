"use client";

import { useTranslations } from "next-intl";
import {
  EditProfileForm,
  ProfileQueryState,
  ProfileScreen,
  useProfileQuery,
} from "@/features/profile";

export default function ProfilModifierPage() {
  const t = useTranslations("Profile");
  const profileQuery = useProfileQuery();

  return (
    <ProfileScreen title={t("editPageTitle")} backLabel={t("back")}>
      <ProfileQueryState
        isLoading={profileQuery.isLoading}
        isError={profileQuery.isError}
        onRetry={() => void profileQuery.refetch()}
      >
        {profileQuery.data ? <EditProfileForm profile={profileQuery.data} /> : null}
      </ProfileQueryState>
    </ProfileScreen>
  );
}