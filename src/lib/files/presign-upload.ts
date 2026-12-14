import { z } from "zod";
import { apiFetch } from "@/lib/api/client";
import { prepareFileForUpload } from "@/lib/files/prepare-upload";
import { clientEnv } from "@/lib/env";
import { getAccessToken } from "@/features/auth/store/session";

const presignSchema = z.object({
  file_id: z.string(),
  upload_url: z.string(),
  expires_in: z.number(),
});

export type PresignUploadCategory =
  "profile_photo" | "identity" | "diploma" | "request_photo" | "other";

export type PendingUpload = {
  fileId: string;
  uploadUrl: string;
  blob: Blob;
  contentType: string;
  completed: boolean;
};

function parsePresign(payload: unknown) {
  return presignSchema.parse(payload);
}

/** Envoi des octets vers l’API (proxy R2) — évite le CORS sur le bucket Cloudflare. */
export function uploadBlobWithProgress(
  fileId: string,
  blob: Blob,
  contentType: string,
  onProgress?: (ratio: number) => void,
  signal?: AbortSignal,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const url = `${clientEnv.NEXT_PUBLIC_API_BASE_URL}/api/v1/files/${encodeURIComponent(fileId)}/content`;
    xhr.open("PUT", url);
    xhr.timeout = 120_000;
    xhr.setRequestHeader("Content-Type", contentType);
    const token = getAccessToken();
    if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(event.loaded / event.total);
      }
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      let detail = "Échec de l’envoi du fichier. Réessayez.";
      try {
        const body = JSON.parse(xhr.responseText) as {
          detail?: string;
          message?: string;
        };
        if (typeof body.message === "string") detail = body.message;
        else if (typeof body.detail === "string") detail = body.detail;
      } catch {
        /* corps non JSON */
      }
      reject(new Error(detail));
    };
    xhr.onerror = () => reject(new Error("Erreur réseau pendant l’envoi."));
    xhr.onabort = () => reject(new DOMException("Aborted", "AbortError"));
    xhr.ontimeout = () => reject(new Error("Délai d’envoi dépassé. Réessayez."));
    if (signal) {
      signal.addEventListener("abort", () => xhr.abort());
    }
    xhr.send(blob);
  });
}

/**
 * Chaîne presign → upload (avec reprise possible) → complete.
 * Retourne le file_id utilisable côté API métier.
 */
export async function presignUploadFile(
  blob: Blob,
  contentType: string,
  filename: string,
  category: PresignUploadCategory,
  options?: {
    onProgress?: (ratio: number) => void;
    signal?: AbortSignal;
    resume?: PendingUpload | null;
  },
): Promise<{ fileId: string; pending?: PendingUpload }> {
  let pending = options?.resume ?? null;
  if (!pending || pending.completed === false) {
    if (!pending) {
      const raw = await apiFetch<unknown>("/api/v1/files/uploads/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename,
          content_type: contentType,
          category,
          size_bytes: blob.size,
        }),
        signal: options?.signal,
      });
      const presign = parsePresign(raw);
      pending = {
        fileId: presign.file_id,
        uploadUrl: presign.upload_url,
        blob,
        contentType,
        completed: false,
      };
    }
    await uploadBlobWithProgress(
      pending.fileId,
      pending.blob,
      pending.contentType,
      options?.onProgress,
      options?.signal,
    );
    pending = { ...pending, completed: true };
  }

  await apiFetch<unknown>(`/api/v1/files/${pending.fileId}/complete`, {
    method: "POST",
    signal: options?.signal,
  });
  return { fileId: pending.fileId };
}

/** Compression côté client puis chaîne presign → upload → complete. */
export async function presignUploadFromFile(
  file: File,
  category: PresignUploadCategory,
  options?: {
    onProgress?: (ratio: number) => void;
    signal?: AbortSignal;
    resume?: PendingUpload | null;
  },
): Promise<{ fileId: string; pending?: PendingUpload; previewUrl?: string }> {
  const prepared = await prepareFileForUpload(file, category);
  const { fileId, pending } = await presignUploadFile(
    prepared.blob,
    prepared.contentType,
    prepared.filename,
    category,
    options,
  );
  return { fileId, pending, previewUrl: prepared.previewUrl };
}
