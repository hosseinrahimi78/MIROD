// The bridge between this backend and the AI code in src/fashion-ai (your friend's project, kept as it is).
//   makeOutfitImage    product photos -> ONE outfit picture      (his image.service.js)
//   describePicture    that picture   -> Persian title + texts   (his content.service.js)
// This file only translates between the two worlds: it changes nothing in his files.
import "./config.js"; // must come first: it prepares the settings that fashion-ai reads
import { generateFashionImage } from "./fashion-ai/services/image.service.js";
import { generatePersianContent } from "./fashion-ai/services/content.service.js";
import { validateAndPrepareImage } from "./fashion-ai/utils/image.utils.js";
import { HttpError } from "./errors.js";

// An AI failure: the message is shown to the admin (in Persian), the technical details go to the terminal.
export class AiError extends HttpError {
    constructor(message) {
        super(502, message);
    }
}

// his error codes -> a message for the admin
const messages = {
    PROVIDER_TIMEOUT: "پاسخ سرویس هوش مصنوعی خیلی طول کشید؛ دوباره تلاش کنید.",
    PROVIDER_UNREACHABLE: "ارتباط با سرویس هوش مصنوعی برقرار نشد.",
    PROVIDER_AUTH_ERROR: "کلید API پذیرفته نشد؛ GAPGPT_API_KEY را در backend/.env بررسی کنید.",
    PROVIDER_RATE_LIMIT: "تعداد درخواست‌ها زیاد است؛ کمی بعد دوباره تلاش کنید.",
    PROVIDER_REQUEST_REJECTED: "سرویس هوش مصنوعی درخواست را نپذیرفت (جزئیات در ترمینال بک‌اند).",
    CONFIGURATION_ERROR: "تنظیمات هوش مصنوعی کامل نیست؛ فایل backend/.env را بررسی کنید.",
    IMAGE_DOWNLOAD_FAILED: "دانلود عکس ساخته‌شده انجام نشد.",
    EMPTY_IMAGE: "عکس یکی از محصولات معتبر نیست.",
    INVALID_IMAGE_CONTENT: "عکس یکی از محصولات معتبر نیست.",
    CORRUPTED_IMAGE: "عکس یکی از محصولات معتبر نیست.",
    UNSUPPORTED_IMAGE_FORMAT: "عکس یکی از محصولات معتبر نیست.",
};

function wrap(err) {
    if (err instanceof AiError || err instanceof HttpError) return err;
    console.error("AI error:", err?.code ?? err?.name, "-", err?.message);
    return new AiError(messages[err?.code] ?? "ساخت عکس انجام نشد؛ دوباره تلاش کنید.");
}

/*
  photos: [{ buffer, fileName }]   gender: "male" | "female"
  Returns { buffer, mimeType } (the picture, not saved yet).
*/
export async function makeOutfitImage(photos, gender) {
    try {
        // his own check: real pixels, supported format (sharp)
        const prepared = await Promise.all(
            photos.map((photo, index) => validateAndPrepareImage(photo.buffer, { index, originalName: photo.fileName }))
        );
        return await generateFashionImage(prepared, { gender });
    } catch (err) {
        throw wrap(err);
    }
}

// Returns { bigTitle, smallTitle, description, tags }. Throws when the AI answer cannot be used.
export async function describePicture(picture, gender) {
    try {
        return await generatePersianContent(picture, { gender });
    } catch (err) {
        throw wrap(err);
    }
}
