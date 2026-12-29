const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
type AllowedImageType = (typeof ALLOWED_IMAGE_TYPES)[number];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

export type ValidatedImage = {
  buffer: Buffer;
  contentType: AllowedImageType;
  extension: "jpg" | "png" | "webp";
};

function detectImageType(buffer: Buffer): AllowedImageType | null {
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return "image/jpeg";
  }

  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "image/png";
  }

  if (
    buffer.length >= 12 &&
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return "image/webp";
  }

  return null;
}

function extensionForType(contentType: AllowedImageType): "jpg" | "png" | "webp" {
  switch (contentType) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
  }
}

export function validateImageFile(file: File): Promise<ValidatedImage> {
  return file.arrayBuffer().then((arrayBuffer) => {
    const buffer = Buffer.from(arrayBuffer);

    if (buffer.length === 0) {
      throw new Error("Empty files cannot be uploaded.");
    }

    if (buffer.length > MAX_FILE_SIZE_BYTES) {
      throw new Error("Each photo can be at most 5 MB.");
    }

    const detectedType = detectImageType(buffer);

    if (!detectedType || !ALLOWED_IMAGE_TYPES.includes(detectedType)) {
      throw new Error("Only JPEG, PNG or WebP files are allowed.");
    }

    if (file.type && !ALLOWED_IMAGE_TYPES.includes(file.type as AllowedImageType)) {
      throw new Error("Only JPEG, PNG or WebP files are allowed.");
    }

    return {
      buffer,
      contentType: detectedType,
      extension: extensionForType(detectedType),
    };
  });
}
