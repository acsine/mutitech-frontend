const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "application/pdf"]);

export class WorkspaceFileError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "WorkspaceFileError";
  }
}

export function assertWorkspaceFile(file: File): void {
  if (!ALLOWED.has(file.type)) {
    throw new WorkspaceFileError("Formats acceptés : JPG, PNG ou PDF (5 Mo max).");
  }
  if (file.size > MAX_BYTES) {
    throw new WorkspaceFileError("Fichier trop volumineux (5 Mo maximum).");
  }
}

export async function processTechnicianPhoto(file: File): Promise<{
  blob: Blob;
  previewUrl: string;
  contentType: string;
  filename: string;
}> {
  assertWorkspaceFile(file);
  if (file.type === "application/pdf") {
    throw new WorkspaceFileError("Utilisez une photo JPG ou PNG pour le profil.");
  }
  const bitmap = await createImageBitmap(file);
  const edge = Math.min(bitmap.width, bitmap.height);
  const sx = (bitmap.width - edge) / 2;
  const sy = (bitmap.height - edge) / 2;
  const target = 640;
  const canvas = document.createElement("canvas");
  canvas.width = target;
  canvas.height = target;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new WorkspaceFileError("Impossible de préparer l’image.");
  ctx.drawImage(bitmap, sx, sy, edge, edge, 0, 0, target, target);
  bitmap.close();
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) resolve(result);
        else reject(new WorkspaceFileError("Échec de la compression."));
      },
      "image/jpeg",
      0.85,
    );
  });
  const previewUrl = URL.createObjectURL(blob);
  return {
    blob,
    previewUrl,
    contentType: "image/jpeg",
    filename: file.name.replace(/\.\w+$/, "") + ".jpg",
  };
}

/**
 * Fichiers documents / mission : images compressées, PDF inchangé.
 * Préférer `uploadFile` sur `useFileUpload` ou `presignUploadFromFile`.
 */
export async function fileToUploadBlob(
  file: File,
  category: "identity" | "diploma" | "other" = "other",
): Promise<{
  blob: Blob;
  contentType: string;
  filename: string;
  previewUrl?: string;
}> {
  assertWorkspaceFile(file);
  const { prepareFileForUpload } = await import("@/lib/files/prepare-upload");
  return prepareFileForUpload(file, category);
}
