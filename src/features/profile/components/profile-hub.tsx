"use client";

import type { ReactNode } from "react";
import {
  Bell,
  ChevronRight,
  MapPin,
  MessageCircle,
  Shield,
  Trash2,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";
import { Tag } from "@/components/ui/tag";
import { Link } from "@/navigation";
import type { UserProfile } from "@/features/profile/api/parse";
import { useProfileAvatarUpload } from "@/features/profile/hooks/use-profile-avatar-upload";
import { splitDistrict } from "@/features/profile/lib/district";
import { EditProfileForm } from "@/features/profile/components/edit-profile-form";
import { AvatarPicker } from "@/features/profile/components/avatar-picker";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { dispatchOpenNotifications } from "@/features/notifications";

function HubAction({
  icon,
  title,
  description,
  onClick,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-11 w-full items-center gap-3 rounded-[var(--radius-md)] border border-hairline bg-surface px-4 py-3 text-left transition-colors hover:bg-brand-surface"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-canvas text-trust">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-ink-primary">{title}</span>
        <span className="block text-xs text-muted">{description}</span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden />
    </button>
  );
}

function HubLink({
  href,
  icon,
  title,
  description,
}: {
  href: string;
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="flex min-h-11 items-center gap-3 rounded-[var(--radius-md)] border border-hairline bg-surface px-4 py-3 transition-colors hover:bg-brand-surface"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-canvas text-trust">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-ink-primary">{title}</span>
        <span className="block text-xs text-muted">{description}</span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden />
    </Link>
  );
}

export function ProfileHub({ profile }: { profile: UserProfile }) {
  const t = useTranslations("Profile");
  const { avatarUrl, onAvatar, isUploading } = useProfileAvatarUpload(profile);
  const { neighborhood } = splitDistrict(profile.district);

  return (
    <div className="space-y-8">
      <Card className="flex flex-col gap-4 border-hairline p-5 sm:flex-row sm:items-center lg:gap-6 lg:p-6">
          <AvatarPicker
            displayName={profile.display_name}
            imageUrl={avatarUrl}
            onPickFile={onAvatar}
            isUploading={isUploading}
          />
          <div className="min-w-0 flex-1 space-y-1.5">
            <h2 className="text-xl font-bold wrap-break-word text-ink-primary lg:text-2xl">
              {profile.display_name}
            </h2>
            <p className="text-sm text-muted wrap-break-word">{profile.email}</p>
            {profile.city ? (
              <p className="flex items-center gap-1.5 text-sm text-muted">
                <MapPin className="size-3.5 shrink-0 text-brand" aria-hidden />
                <span>
                  {profile.city}
                  {neighborhood ? ` — ${neighborhood}` : ""}
                </span>
              </p>
            ) : null}
            <Tag tone={profile.status === "active" ? "success" : "warning"}>
              {profile.status === "active"
                ? t("statusActive")
                : profile.status === "deletion_requested"
                  ? t("statusDeletion")
                  : t("statusOther")}
            </Tag>
          </div>
      </Card>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(15rem,18rem)] lg:items-start lg:gap-8 xl:grid-cols-[1fr_20rem]">
        <section aria-labelledby="profile-contact-title" className="min-w-0 space-y-4">
          <div>
            <h3 id="profile-contact-title" className="text-lg font-bold text-ink-primary">
              {t("contactSectionTitle")}
            </h3>
            <p className="mt-1 text-sm text-muted">{t("contactSectionLead")}</p>
          </div>
          <EditProfileForm profile={profile} variant="hub" />
        </section>

        <aside className="space-y-3 lg:sticky lg:top-24">
          <h3 className="text-sm font-semibold text-ink-primary">{t("hubNav")}</h3>
          <nav className="flex flex-col gap-2" aria-label={t("hubNav")}>
            <HubLink
              href="/messages"
              icon={<MessageCircle className="size-4" aria-hidden />}
              title={t("messagesTitle")}
              description={t("messagesDescription")}
            />
            <HubAction
              icon={<Bell className="size-4" aria-hidden />}
              title={t("alertsTitle")}
              description={t("alertsDescription")}
              onClick={() => dispatchOpenNotifications()}
            />
            <HubLink
              href="/profil/notifications"
              icon={<Bell className="size-4" aria-hidden />}
              title={t("notificationsTitle")}
              description={t("notificationsDescription")}
            />
            <HubLink
              href="/profil/securite"
              icon={<Shield className="size-4" aria-hidden />}
              title={t("securityTitle")}
              description={t("securityDescription")}
            />
            <HubLink
              href="/profil/supprimer"
              icon={<Trash2 className="size-4 text-error" aria-hidden />}
              title={t("deleteTitle")}
              description={t("deleteDescription")}
            />
          </nav>
          <div className="border-t border-hairline pt-4">
            <LogoutButton className="w-full justify-center" variant="ghost" />
          </div>
        </aside>
      </div>
    </div>
  );
}