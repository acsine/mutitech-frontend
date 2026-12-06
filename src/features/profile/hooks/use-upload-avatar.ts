"use client";

import { useMutation } from "@tanstack/react-query";
import { presignUploadFromFile } from "@/lib/files/presign-upload";

/** Chaîne presign → upload via API → complete pour une photo de profil. */
export function useUploadAvatarMutation() {
  return useMutation({
    mutationFn: async (file: File) => {
      const { fileId, previewUrl } = await presignUploadFromFile(file, "profile_photo");
      if (!previewUrl) {
        throw new Error("Impossible de préparer la photo.");
      }
      return { fileId, previewUrl };
    },
  });
}
