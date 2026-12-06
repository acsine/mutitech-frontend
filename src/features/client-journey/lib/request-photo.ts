import {
  compressImageForUpload,
  ImageCompressError,
} from "@/lib/files/compress-image";

export class RequestPhotoError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RequestPhotoError";
  }
}

export async function compressRequestPhoto(file: File): Promise<{
  blob: Blob;
  contentType: string;
  filename: string;
}> {
  try {
    return await compressImageForUpload(file, {
      maxEdge: 1280,
      squareCrop: true,
      quality: 0.82,
    });
  } catch (error) {
    if (error instanceof ImageCompressError) {
      throw new RequestPhotoError(error.message);
    }
    throw error;
  }
}
