"use client";

import { Camera } from "lucide-react";
import { useRef, type ChangeEvent } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";
import {
  ProfileImageError,
  assertProfileImageFile,
} from "@/features/profile/lib/image";
import { useToast } from "@/components/ui/toast";

export function AvatarPicker({
  displayName,
  imageUrl,
  onPickFile,
  isUploading,
}: {
  displayName: string;
  imageUrl?: string;
  onPickFile: (file: File) => void;
  isUploading?: boolean;
}) {
  const t = useTranslations("Profile");
  const { push } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const initials = displayName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const openPicker = () => inputRef.current?.click();

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      assertProfileImageFile(file);
      onPickFile(file);
    } catch (error) {
      const message =
        error instanceof ProfileImageError ? error.message : t("avatarUnexpectedError");
      push(message, "error");
    }
  };

  return (
    <div className="flex flex-col items-center space-y-2 pt-1 text-center">
      <div className="relative">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- URL signée distante
          <img
            src={imageUrl}
            alt=""
            className="size-[88px] rounded-full border-2 border-trust-soft object-cover"
          />
        ) : (
          <div
            className="flex size-[88px] items-center justify-center rounded-full bg-trust-soft text-[26px] font-bold text-trust"
            aria-hidden
          >
            {initials}
          </div>
        )}
        <button
          type="button"
          onClick={openPicker}
          disabled={isUploading}
          aria-label={t("avatarChangeAria")}
          className={cn(
            "absolute right-0 bottom-0 flex size-9 items-center justify-center rounded-full border-2 border-surface bg-brand-strong text-white",
            isUploading && "opacity-60",
          )}
        >
          <Camera className="size-4" aria-hidden />
        </button>
        <input
          ref={inputRef}
          id="profile-avatar-input"
          type="file"
          accept="image/png,image/jpeg"
          className="hidden"
          aria-label={t("avatarChangeAria")}
          onChange={onChange}
        />
      </div>
      <button
        type="button"
        onClick={openPicker}
        disabled={isUploading}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-strong disabled:opacity-60"
      >
        <Camera className="size-4" aria-hidden />
        {isUploading ? t("avatarUploading") : t("avatarChange")}
      </button>
      <p className="text-xs text-muted">{t("avatarHint")}</p>
    </div>
  );
}
