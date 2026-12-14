import { assertProfileImageFile, ProfileImageError } from "@/features/profile/lib/image";

export class ValidateUploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidateUploadError";
  }
}

const IDENTITY_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);
import {
  MAX_UPLOAD_OUTPUT_BYTES,
  MAX_UPLOAD_SOURCE_IMAGE_BYTES,
} from "@/lib/files/upload-limits";

/** Contrôle client avant tout appel presign (photo de profil). */
export function validateProfilePhotoBeforeUpload(file: File): void {
  try {
    assertProfileImageFile(file);
  } catch (error) {
    if (error instanceof ProfileImageError) {
      throw new ValidateUploadError(error.message);
    }
    throw error;
  }
}

/** Contrôle client pour pièce d’identité (CNI recto / verso). */
export function validateIdentityDocumentBeforeUpload(file: File): void {
  if (!IDENTITY_MIME.has(file.type)) {
    throw new ValidateUploadError("Formats acceptés : JPG, PNG, WebP ou PDF.");
  }
  const max =
    file.type === "application/pdf"
      ? MAX_UPLOAD_OUTPUT_BYTES
      : MAX_UPLOAD_SOURCE_IMAGE_BYTES;
  if (file.size > max) {
    throw new ValidateUploadError(
      file.type === "application/pdf"
        ? "PDF trop volumineux (5 Mo maximum)."
        : "Photo trop lourde (24 Mo max.) — elle sera compressée avant envoi.",
    );
  }
}