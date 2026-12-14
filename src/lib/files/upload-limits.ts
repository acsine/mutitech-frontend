/** Limite après compression / PDF (alignée backend FILE_MAX_BYTES). */
export const MAX_UPLOAD_OUTPUT_BYTES = 5 * 1024 * 1024;

/** Photos CNI / diplômes : prise sur téléphone souvent > 5 Mo — compresser avant envoi R2. */
export const MAX_UPLOAD_SOURCE_IMAGE_BYTES = 24 * 1024 * 1024;