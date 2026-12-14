import type { PresignUploadCategory } from "@/lib/files/presign-upload";
import { compressImageForUpload, ImageCompressError } from "@/lib/files/compress-image";
import { processProfileImage, ProfileImageError } from "@/features/profile/lib/image";
import {
  MAX_UPLOAD_OUTPUT_BYTES,
  MAX_UPLOAD_SOURCE_IMAGE_BYTES,
} from "@/lib/files/upload-limits";

const PDF = "application/pdf";

export class PrepareUploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PrepareUploadError";
  }
}

export type PreparedUpload = {
  blob: Blob;
  contentType: string;
  filename: string;
  previewUrl?: string;
};

/**
 * Prépare tout fichier avant presign + proxy R2 : images compressées en JPEG,
 * PDF transmis tel quel sous la limite serveur.
 */
export async function prepareFileForUpload(
  file: File,
  category: PresignUploadCategory,
): Promise<PreparedUpload> {
  if (file.type === PDF) {
    if (file.size > MAX_UPLOAD_OUTPUT_BYTES) {
      throw new PrepareUploadError("PDF trop volumineux (5 Mo maximum).");
    }
    if (category === "profile_photo" || category === "request_photo") {
      throw new PrepareUploadError("Ce type de fichier attend une image (JPG, PNG ou WebP).");
    }
    return {
      blob: file,
      contentType: file.type,
      filename: file.name,
    };
  }

  if (file.size > MAX_UPLOAD_SOURCE_IMAGE_BYTES) {
    throw new PrepareUploadError("Image trop volumineuse (24 Mo maximum avant compression).");
  }

  try {
    if (category === "profile_photo") {
      const processed = await processProfileImage(file);
      return {
        blob: processed.blob,
        contentType: processed.contentType,
        filename: processed.filename,
        previewUrl: processed.previewUrl,
      };
    }

    if (category === "request_photo") {
      const compressed = await compressImageForUpload(file, {
        maxEdge: 1280,
        squareCrop: true,
        quality: 0.82,
      });
      return {
        ...compressed,
        previewUrl: URL.createObjectURL(compressed.blob),
      };
    }

    if (category === "identity" || category === "diploma") {
      const compressed = await compressImageForUpload(file, {
        maxEdge: 2048,
        quality: 0.85,
      });
      return {
        ...compressed,
        previewUrl: URL.createObjectURL(compressed.blob),
      };
    }

    const compressed = await compressImageForUpload(file, { maxEdge: 1280 });
    return {
      ...compressed,
      previewUrl: URL.createObjectURL(compressed.blob),
    };
  } catch (error) {
    if (error instanceof ImageCompressError || error instanceof ProfileImageError) {
      throw new PrepareUploadError(error.message);
    }
    throw error;
  }
}