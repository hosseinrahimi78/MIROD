import sharp from "sharp";
import AppError from "./app-error.js";

export const SUPPORTED_MIME_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

const MIME_BY_FORMAT = {
  jpeg: "image/jpeg",
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  tiff: "image/tiff",
  gif: "image/gif",
  avif: "image/avif",
};

const EXTENSION_BY_MIME = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const MAX_INPUT_PIXELS = 40_000_000;

export function isSupportedMimeType(mimeType = "") {
  return SUPPORTED_MIME_TYPES.includes(String(mimeType).toLowerCase());
}

/**
 * Read the real image type from the file bytes instead of trusting the
 * client supplied MIME type or file extension.
 */
export function sniffImageMimeType(buffer) {
  if (!buffer || buffer.length < 12) return null;

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "image/jpeg";

  if (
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

  const riff = buffer.toString("ascii", 0, 4);
  const webp = buffer.toString("ascii", 8, 12);
  if (riff === "RIFF" && webp === "WEBP") return "image/webp";

  const gif = buffer.toString("ascii", 0, 3);
  if (gif === "GIF") return "image/gif";

  const tiffLittle = buffer[0] === 0x49 && buffer[1] === 0x49 && buffer[2] === 0x2a;
  const tiffBig = buffer[0] === 0x4d && buffer[1] === 0x4d && buffer[2] === 0x00;
  if (tiffLittle || tiffBig) return "image/tiff";

  if (buffer.toString("ascii", 4, 8) === "ftyp") return "image/avif";

  return null;
}

export function extensionForMimeType(mimeType = "") {
  return EXTENSION_BY_MIME[String(mimeType).toLowerCase()] || "png";
}

export function mimeTypeFromBuffer(buffer) {
  return sniffImageMimeType(buffer) || "image/png";
}

export function bufferToDataUrl(buffer, mimeType) {
  const safeMimeType = sniffImageMimeType(buffer) || mimeType || "image/png";
  return `data:${safeMimeType};base64,${buffer.toString("base64")}`;
}

/**
 * Validate the actual pixel data with Sharp and return a normalized image
 * that the image provider accepts (JPEG, PNG or WEBP).
 */
export async function validateAndPrepareImage(buffer, { index = 0, originalName = "image" } = {}) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new AppError(
      `Image "${originalName}" is empty. Please upload a valid image file.`,
      422,
      "EMPTY_IMAGE"
    );
  }

  const sniffedMimeType = sniffImageMimeType(buffer);

  if (!sniffedMimeType) {
    throw new AppError(
      `Image "${originalName}" is not a valid JPEG, PNG or WEBP file.`,
      422,
      "INVALID_IMAGE_CONTENT"
    );
  }

  let metadata;

  try {
    metadata = await sharp(buffer, { failOn: "error", limitInputPixels: MAX_INPUT_PIXELS }).metadata();
  } catch {
    throw new AppError(
      `Image "${originalName}" could not be decoded. The file may be corrupted or incomplete.`,
      422,
      "CORRUPTED_IMAGE"
    );
  }

  if (!metadata.format || !MIME_BY_FORMAT[metadata.format]) {
    throw new AppError(
      `Image "${originalName}" uses an unsupported format. Use JPEG, PNG or WEBP.`,
      415,
      "UNSUPPORTED_IMAGE_FORMAT"
    );
  }

  if (!metadata.width || !metadata.height) {
    throw new AppError(
      `Image "${originalName}" has no readable dimensions. The file may be corrupted.`,
      422,
      "CORRUPTED_IMAGE"
    );
  }

  if (!isSupportedMimeType(sniffedMimeType)) {
    // Readable but not one of the accepted upload formats: convert to PNG.
    let converted;
    try {
      converted = await sharp(buffer, { failOn: "error", limitInputPixels: MAX_INPUT_PIXELS })
        .rotate()
        .png()
        .toBuffer();
    } catch {
      throw new AppError(
        `Image "${originalName}" could not be converted to a supported format.`,
        422,
        "IMAGE_CONVERSION_FAILED"
      );
    }

    return {
      index,
      originalName,
      buffer: converted,
      mimeType: "image/png",
      width: metadata.width,
      height: metadata.height,
    };
  }

  return {
    index,
    originalName,
    buffer,
    mimeType: sniffedMimeType === "image/jpg" ? "image/jpeg" : sniffedMimeType,
    width: metadata.width,
    height: metadata.height,
  };
}

export default {
  SUPPORTED_MIME_TYPES,
  isSupportedMimeType,
  sniffImageMimeType,
  extensionForMimeType,
  mimeTypeFromBuffer,
  bufferToDataUrl,
  validateAndPrepareImage,
};
