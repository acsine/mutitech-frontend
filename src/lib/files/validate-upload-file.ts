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
const MAX_IDENTITY_BYTES = 5 * 1024 * 1024;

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
  if (file.size > MAX_IDENTITY_BYTES) {
    throw new ValidateUploadError("Fichier trop volumineux (5 Mo maximum).");
  }
}