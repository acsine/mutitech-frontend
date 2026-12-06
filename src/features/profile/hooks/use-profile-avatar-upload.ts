"use client";

import { useTranslations } from "next-intl";
import { useToast } from "@/components/ui/toast";
import type { UserProfile } from "@/features/profile/api/parse";
import { isTechnicianRole } from "@/features/auth/lib/roles";
import { useSignedAvatarUrl } from "@/features/profile/hooks/use-signed-avatar-url";
import { useUploadAvatarMutation } from "@/features/profile/hooks/use-upload-avatar";
import {
  usePatchTechnicianPhotoMutation,
  useTechnicianProfileQuery,
} from "@/features/profile/hooks/use-technician-photo";
import { useProfileUiStore } from "@/features/profile/store/profile-ui";

/** Photo de profil (client + technicien) — prévisualisation et envoi. */
export function useProfileAvatarUpload(profile: UserProfile) {
  const t = useTranslations("Profile");
  const { push } = useToast();
  const uploadMutation = useUploadAvatarMutation();
  const patchPhotoMutation = usePatchTechnicianPhotoMutation();
  const technicianQuery = useTechnicianProfileQuery(profile.role);
  const pendingPreview = useProfileUiStore((s) => s.pendingAvatarPreviewUrl);
  const pendingFileId = useProfileUiStore((s) => s.pendingAvatarFileId);
  const setPendingAvatar = useProfileUiStore((s) => s.setPendingAvatar);

  const photoFileId = pendingFileId ?? technicianQuery.data?.photo_file_id ?? null;
  const signedUrl = useSignedAvatarUrl(photoFileId);
  const avatarUrl = pendingPreview ?? signedUrl.data?.url;

  const onAvatar = (file: File) => {
    void uploadMutation
      .mutateAsync(file)
      .then(async (result) => {
        setPendingAvatar(result.fileId, result.previewUrl);
        if (isTechnicianRole(profile.role)) {
          await patchPhotoMutation.mutateAsync(result.fileId);
        }
        push(t("avatarSuccess"), "success");
      })
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : t("saveError");
        push(message, "error");
      });
  };

  return {
    avatarUrl,
    onAvatar,
    isUploading: uploadMutation.isPending,
  };
}