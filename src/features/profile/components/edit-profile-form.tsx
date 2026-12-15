"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Save, User } from "lucide-react";
import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useToast } from "@/components/ui/toast";
import type { UserProfile } from "@/features/profile/api/parse";
import { useCitiesQuery } from "@/features/profile/hooks/use-cities-query";
import { useUpdateProfileMutation } from "@/features/profile/hooks/use-update-profile-mutation";
import { useProfileAvatarUpload } from "@/features/profile/hooks/use-profile-avatar-upload";
import { useUnsavedChanges } from "@/features/profile/hooks/use-unsaved-changes";
import { splitDistrict } from "@/features/profile/lib/district";
import {
  editProfileSchema,
  type EditProfileValues,
} from "@/features/profile/schemas/edit-profile.schema";
import { useRouter } from "@/navigation";
import { LocationInfoBanner } from "./location-info-banner";
import { AvatarPicker } from "./avatar-picker";

function profileToForm(profile: UserProfile): EditProfileValues {
  const { neighborhood, landmark } = splitDistrict(profile.district);
  return {
    displayName: profile.display_name,
    city: profile.city ?? "",
    neighborhood,
    landmark,
    locale: profile.locale === "en" ? "en" : "fr",
  };
}

export function EditProfileForm({
  profile,
  variant = "standalone",
}: {
  profile: UserProfile;
  /** `hub` : formulaire sur la page Mon profil (sans navigation après enregistrement). */
  variant?: "standalone" | "hub";
}) {
  const t = useTranslations("Profile");
  const { push } = useToast();
  const router = useRouter();
  const updateMutation = useUpdateProfileMutation();
  const citiesQuery = useCitiesQuery();
  const { avatarUrl, onAvatar, isUploading } = useProfileAvatarUpload(profile);
  const isHub = variant === "hub";

  const defaultValues = useMemo(() => profileToForm(profile), [profile]);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors, isDirty },
  } = useForm<EditProfileValues>({
    resolver: zodResolver(editProfileSchema),
    defaultValues,
    mode: "onBlur",
  });

  useEffect(() => {
    reset(profileToForm(profile));
  }, [profile, reset]);

  const { confirmOpen, requestLeave, confirmLeave, cancelLeave } =
    useUnsavedChanges(isDirty);

  const displayName = watch("displayName") ?? "";
  const localeValue = watch("locale");

  const onCancel = () => {
    requestLeave(() => {
      if (isHub) {
        reset(profileToForm(profile));
      } else {
        router.push("/profil");
      }
    });
  };

  const onSubmit = handleSubmit(async (values) => {
    try {
      await updateMutation.mutateAsync(values);
      if (values.locale !== profile.locale) {
        router.replace(isHub ? "/profil" : "/profil/modifier", { locale: values.locale });
      }
      push(t("saveSuccess"), "success");
      if (!isHub) {
        router.push("/profil");
      } else {
        reset(values);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : t("saveError");
      push(message, "error");
    }
  });

  const cityOptions = citiesQuery.data ?? [];
  const useCitySelect = cityOptions.length > 0;

  return (
    <>
      <Card className="space-y-5">
        <form onSubmit={onSubmit} noValidate className="space-y-5">
          {!isHub ? (
            <AvatarPicker
              displayName={displayName || profile.display_name}
              imageUrl={avatarUrl}
              onPickFile={onAvatar}
              isUploading={isUploading}
            />
          ) : null}

          {isHub ? (
            <Input
              id="profile-email"
              label={t("emailLabel")}
              value={profile.email}
              readOnly
              disabled
              hint={t("emailHint")}
            />
          ) : null}

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="displayName"
                className="text-[13px] font-semibold text-ink-primary"
              >
                {t("displayNameLabel")}
              </label>
              <span className="text-xs text-muted tabular-nums" aria-live="polite">
                {displayName.length} / 100
              </span>
            </div>
            <div className="relative">
              <User
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-trust"
                aria-hidden
              />
              <input
                id="displayName"
                type="text"
                maxLength={100}
                className="h-[52px] w-full rounded-[var(--radius-md)] border border-hairline bg-surface pr-4 pl-10 text-[15px]"
                {...register("displayName")}
                aria-invalid={errors.displayName ? true : undefined}
                aria-describedby={
                  errors.displayName ? "displayName-error" : "displayName-hint"
                }
              />
            </div>
            {errors.displayName ? (
              <p
                id="displayName-error"
                className="mt-1.5 text-xs text-error"
                role="alert"
              >
                {errors.displayName.message}
              </p>
            ) : (
              <p id="displayName-hint" className="mt-1.5 text-xs text-muted">
                {t("displayNameHint")}
              </p>
            )}
          </div>

          {useCitySelect ? (
            <Select
              id="city"
              label={t("cityLabel")}
              error={errors.city?.message}
              placeholder={t("cityPlaceholder")}
              allowNone
              noneLabel={t("cityPlaceholder")}
              value={watch("city")}
              options={cityOptions.map((city) => ({
                value: city.name,
                label: city.name,
              }))}
              onValueChange={(cityName) =>
                setValue("city", cityName, { shouldValidate: true })
              }
            />
          ) : (
            <Input
              id="city"
              label={t("cityLabel")}
              error={errors.city?.message}
              {...register("city")}
            />
          )}

          <Input
            id="neighborhood"
            label={t("neighborhoodLabel")}
            error={errors.neighborhood?.message}
            {...register("neighborhood")}
          />

          <Input
            id="landmark"
            label={t("landmarkLabel")}
            hint={t("landmarkHint")}
            error={errors.landmark?.message}
            {...register("landmark")}
          />

          <div>
            <p className="mb-2 text-[13px] font-semibold">{t("localeLabel")}</p>
            <SegmentedControl
              ariaLabel={t("localeLabel")}
              value={localeValue}
              onChange={(value) => setValue("locale", value, { shouldDirty: true })}
              options={[
                { value: "fr", label: t("localeFr") },
                { value: "en", label: t("localeEn") },
              ]}
            />
          </div>

          <LocationInfoBanner cityName={watch("city")} />

          <div className="space-y-2.5 pt-1">
            <Button
              type="submit"
              className="w-full"
              loading={updateMutation.isPending}
              disabled={updateMutation.isPending}
            >
              <Save className="size-4" aria-hidden />
              {t("save")}
            </Button>
            {isHub ? (
              <Button
                type="button"
                variant="ghost"
                className="w-full"
                disabled={!isDirty}
                onClick={onCancel}
              >
                {t("resetChanges")}
              </Button>
            ) : (
              <Button type="button" variant="ghost" className="w-full" onClick={onCancel}>
                {t("cancel")}
              </Button>
            )}
          </div>
        </form>
      </Card>
      <ConfirmDialog
        open={confirmOpen}
        title={t("unsavedTitle")}
        description={t("unsavedDescription")}
        confirmLabel={t("unsavedLeave")}
        onConfirm={confirmLeave}
        onCancel={cancelLeave}
      />
    </>
  );
}
