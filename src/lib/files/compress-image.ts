import {
  MAX_UPLOAD_OUTPUT_BYTES,
  MAX_UPLOAD_SOURCE_IMAGE_BYTES,
} from "@/lib/files/upload-limits";
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export class ImageCompressError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImageCompressError";
  }
}

export type CompressImageOptions = {
  /** Plus grand côté en pixels après redimensionnement. */
  maxEdge?: number;
  quality?: number;
  /** Recadrage carré centré (photos de déclaration, avatar). */
  squareCrop?: boolean;
};

function jpgFilename(originalName: string): string {
  return originalName.replace(/\.\w+$/i, "") + ".jpg";
}

/**
 * Redimensionne et compresse en JPEG avant envoi vers le stockage objet.
 */
export async function compressImageForUpload(
  file: File,
  options?: CompressImageOptions,
): Promise<{
  blob: Blob;
  contentType: string;
  filename: string;
}> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new ImageCompressError(
      "Formats acceptés : JPG, PNG ou WebP (jusqu’à 24 Mo, compression automatique).",
    );
  }
  if (file.size > MAX_UPLOAD_SOURCE_IMAGE_BYTES) {
    throw new ImageCompressError("Image trop volumineuse (24 Mo maximum avant compression).");
  }

  const maxEdge = options?.maxEdge ?? 1280;
  const quality = options?.quality ?? 0.82;
  const squareCrop = options?.squareCrop ?? false;

  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new ImageCompressError("Impossible de préparer l’image.");

  if (squareCrop) {
    const edge = Math.min(bitmap.width, bitmap.height);
    const sx = (bitmap.width - edge) / 2;
    const sy = (bitmap.height - edge) / 2;
    canvas.width = maxEdge;
    canvas.height = maxEdge;
    ctx.drawImage(bitmap, sx, sy, edge, edge, 0, 0, maxEdge, maxEdge);
  } else {
    const longest = Math.max(bitmap.width, bitmap.height);
    const target = Math.min(longest, maxEdge);
    const scale = target / longest;
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  }

  bitmap.close();

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) resolve(result);
        else reject(new ImageCompressError("Échec de la compression."));
      },
      "image/jpeg",
      quality,
    );
  });

  if (blob.size > MAX_UPLOAD_OUTPUT_BYTES) {
    throw new ImageCompressError(
      "Image encore trop lourde après compression. Rapprochez-vous ou choisissez une photo plus nette.",
    );
  }

  return {
    blob,
    contentType: "image/jpeg",
    filename: jpgFilename(file.name),
  };
}
