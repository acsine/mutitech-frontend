"use client";

import { useCallback, useState } from "react";
import {
  presignUploadFile,
  type PendingUpload,
  type PresignUploadCategory,
} from "@/lib/files/presign-upload";
import { prepareFileForUpload } from "@/lib/files/prepare-upload";
import { useCandidatureDraftStore } from "@/features/technician-workspace/store/candidature-draft";

export function useFileUpload(category: PresignUploadCategory, storageKey: string) {
  const rememberPending = useCandidatureDraftStore((s) => s.rememberPendingUpload);
  const clearPending = useCandidatureDraftStore((s) => s.clearPendingUpload);
  const pendingResume = useCandidatureDraftStore(
    (s) => s.pendingUploads.find((p) => p.key === storageKey)?.pending ?? null,
  );
  const [progress, setProgress] = useState(0);
  const [isUploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upload = useCallback(
    async (blob: Blob, contentType: string, filename: string) => {
      setUploading(true);
      setError(null);
      setProgress(0);
      try {
        const result = await presignUploadFile(blob, contentType, filename, category, {
          onProgress: setProgress,
          resume: pendingResume,
        });
        clearPending(storageKey);
        return result.fileId;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Envoi impossible. Réessayez.";
        setError(message);
        const pending: PendingUpload = pendingResume ?? {
          fileId: "",
          uploadUrl: "",
          blob,
          contentType,
          completed: false,
        };
        rememberPending(storageKey, pending);
        throw err;
      } finally {
        setUploading(false);
      }
    },
    [category, clearPending, pendingResume, rememberPending, storageKey],
  );

  const uploadFile = useCallback(
    async (file: File) => {
      const prepared = await prepareFileForUpload(file, category);
      return upload(prepared.blob, prepared.contentType, prepared.filename);
    },
    [category, upload],
  );

  return { upload, uploadFile, progress, isUploading, error, retry: upload };
}
