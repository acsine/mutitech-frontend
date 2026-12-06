const MAX_BYTES = 3 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);

export class ProfileImageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ProfileImageError";
  }
}

/** Valide type et taille avant traitement. */
export function assertProfileImageFile(file: File): void {
  if (!ALLOWED.has(file.type)) {
    throw new ProfileImageError("Seuls les fichiers JPG, PNG ou WebP sont acceptés.");
  }
  if (file.size > MAX_BYTES) {
    throw new ProfileImageError("Fichier trop volumineux (3 Mo maximum).");
  }
}

/**
 * Recadre au centre en carré, redimensionne et compresse pour l’envoi vers S3.
 */
export async function processProfileImage(
  file: File,
): Promise<{ blob: Blob; previewUrl: string; contentType: string; filename: string }> {
  assertProfileImageFile(file);
  const bitmap = await createImageBitmap(file);
  const edge = Math.min(bitmap.width, bitmap.height);
  const sx = (bitmap.width - edge) / 2;
  const sy = (bitmap.height - edge) / 2;
  const target = 512;
  const canvas = document.createElement("canvas");
  canvas.width = target;
  canvas.height = target;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new ProfileImageError("Impossible de préparer l’image.");
  }
  ctx.drawImage(bitmap, sx, sy, edge, edge, 0, 0, target, target);
  bitmap.close();

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) resolve(result);
        else reject(new ProfileImageError("Échec de la compression."));
      },
      "image/jpeg",
      0.85,
    );
  });

  if (blob.size > MAX_BYTES) {
    throw new ProfileImageError("Image encore trop volumineuse après compression.");
  }

  const previewUrl = URL.createObjectURL(blob);
  const filename = file.name.replace(/\.\w+$/, "") + ".jpg";
  return { blob, previewUrl, contentType: "image/jpeg", filename };
}
