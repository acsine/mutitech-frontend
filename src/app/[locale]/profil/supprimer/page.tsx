"use client";

import { useTranslations } from "next-intl";
import { DeleteAccountForm, ProfileScreen } from "@/features/profile";

export default function ProfilSupprimerPage() {
  const t = useTranslations("Profile");

  return (
    <ProfileScreen
      title={t("deletePageTitle")}
      subtitle={t("deletePageSubtitle")}
      backLabel={t("back")}
    >
      <DeleteAccountForm />
    </ProfileScreen>
  );
}