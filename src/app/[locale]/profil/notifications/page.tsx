"use client";

import { useTranslations } from "next-intl";
import { NotificationPreferencesForm, ProfileScreen } from "@/features/profile";

export default function ProfilNotificationsPage() {
  const t = useTranslations("Profile");

  return (
    <ProfileScreen
      title={t("notificationsPageTitle")}
      subtitle={t("notificationsPageSubtitle")}
      backLabel={t("back")}
    >
      <NotificationPreferencesForm />
    </ProfileScreen>
  );
}