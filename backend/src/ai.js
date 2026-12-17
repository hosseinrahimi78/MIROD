// The bridge between this backend and the AI code in src/fashion-ai (your friend's project, kept as it is).
//   makeOutfitImage    product photos -> ONE outfit picture      (his image.service.js)
//   describePicture    that picture   -> Persian title + texts   (his content.service.js)
// This file only translates between the two worlds: it changes nothing in his files.
import "./config.js"; // must come first: it prepares the settings that fashion-ai reads
import { generateFashionImage } from "./fashion-ai/services/image.service.js";
import { generatePersianContent } from "./fashion-ai/services/content.service.js";
import { validateAndPrepareImage } from "./fashion-ai/utils/image.utils.js";
import { analyzeUploadedFashionItem as runItemAnalysis } from "./fashion-ai/services/item-analysis.service.js";
import { HttpError } from "./errors.js";

// An AI failure: the message is shown to the admin (in Persian), the technical details go to the terminal.
// `code` tells what went wrong (see errors.js), the website shows it next to the message.
export class AiError extends HttpError {
    constructor(message, code = "AI_FAILED") {
        super(502, message, code);
    }
}

// his error codes -> [our code, a message for the admin]
const messages = {
    PROVIDER_TIMEOUT: ["AI_TIMEOUT", "پاسخ سرویس هوش مصنوعی خیلی طول کشید؛ دوباره تلاش کنید."],
    PROVIDER_UNREACHABLE: ["AI_UNREACHABLE", "ارتباط با سرویس هوش مصنوعی برقرار نشد."],
    PROVIDER_AUTH_ERROR: ["AI_AUTH", "کلید API پذیرفته نشد؛ GAPGPT_API_KEY را در backend/.env بررسی کنید."],
    PROVIDER_RATE_LIMIT: ["AI_RATE_LIMIT", "تعداد درخواست‌ها زیاد است؛ کمی بعد دوباره تلاش کنید."],
    // the provider says no: very often its safety filter (it is stricter for pictures of children and teenagers)
    PROVIDER_REQUEST_REJECTED: [
        "AI_BLOCKED",
        "سرویس هوش مصنوعی درخواست را نپذیرفت (برای رده سنی کودک و نوجوان بیشتر احتمال فیلتر ایمنی هست؛ دوباره تلاش کنید یا ترکیب دیگری بسازید. جزئیات در ترمینال بک‌اند).",
    ],
    CONFIGURATION_ERROR: ["AI_CONFIG", "تنظیمات هوش مصنوعی کامل نیست؛ فایل backend/.env را بررسی کنید."],
    IMAGE_DOWNLOAD_FAILED: ["AI_NO_IMAGE", "دانلود عکس ساخته‌شده انجام نشد."],
    UNEXPECTED_PROVIDER_RESPONSE: ["AI_NO_IMAGE", "سرویس هوش مصنوعی عکسی برنگرداند؛ دوباره تلاش کنید."],
    EMPTY_IMAGE: ["PRODUCT_IMAGE_INVALID", "عکس یکی از محصولات معتبر نیست."],
    INVALID_USER_IMAGE: ["USER_IMAGE_INVALID", "عکس ارسالی قابل خواندن نیست؛ لطفاً یک عکس واضح با فرمت JPG، PNG یا WEBP ارسال کنید."],
    INVALID_CONTENT_RESPONSE: ["ITEM_NOT_RECOGNIZED", "تشخیص آیتم در عکس با اطمینان کافی انجام نشد؛ لطفاً عکس واضح‌تری ارسال کنید."],
    ITEM_ANALYSIS_FAILED: ["ITEM_ANALYSIS_FAILED", "تشخیص آیتم در تصویر انجام نشد؛ لطفاً دوباره تلاش کنید."],
    INVALID_IMAGE_CONTENT: ["PRODUCT_IMAGE_INVALID", "عکس یکی از محصولات معتبر نیست."],
    CORRUPTED_IMAGE: ["PRODUCT_IMAGE_INVALID", "عکس یکی از محصولات معتبر نیست."],
    UNSUPPORTED_IMAGE_FORMAT: ["PRODUCT_IMAGE_INVALID", "عکس یکی از محصولات معتبر نیست."],
};

function wrap(err) {
    if (err instanceof AiError || err instanceof HttpError) return err;
    console.error("AI error:", err?.code ?? err?.name, "-", err?.message);
    const [code, message] = messages[err?.code] ?? ["AI_FAILED", "ساخت عکس انجام نشد؛ دوباره تلاش کنید."];
    return new AiError(message, code);
}

/*
  photos: [{ buffer, fileName }]
  audience: { gender: "male" | "female", age: "adult" | "teen" | "child" }
  Returns { buffer, mimeType } (the picture, not saved yet).
*/
export async function makeOutfitImage(photos, audience, options = {}) {
    try {
        // his own check: real pixels, supported format (sharp)
        const prepared = await Promise.all(
            photos.map((photo, index) => validateAndPrepareImage(photo.buffer, { index, originalName: photo.fileName }))
        );
        return await generateFashionImage(prepared, { ...audience, ...options });
    } catch (err) {
        throw wrap(err);
    }
}

// Returns { bigTitle, smallTitle, description, tags }. Throws when the AI answer cannot be used.
export async function describePicture(picture, audience) {
    try {
        return await generatePersianContent(picture, audience);
    } catch (err) {
        throw wrap(err);
    }
}

// Detect the one central fashion item in a user-uploaded photo. The original
// upload is never saved; only its in-memory buffer is sent to the vision model.
export async function analyzeUploadedFashionItem(photo, options = {}) {
    try {
        let prepared;
        try {
            prepared = await validateAndPrepareImage(photo.buffer, { originalName: photo.fileName || "user-photo" });
        } catch (err) {
            if (["EMPTY_IMAGE", "INVALID_IMAGE_CONTENT", "CORRUPTED_IMAGE", "UNSUPPORTED_IMAGE_FORMAT"].includes(err?.code)) {
                throw new AiError("عکس ارسالی قابل خواندن نیست؛ لطفاً یک عکس واضح با فرمت JPG، PNG یا WEBP ارسال کنید.", "USER_IMAGE_INVALID");
            }
            throw err;
        }
        return await runItemAnalysis(prepared, options);
    } catch (err) {
        throw wrap(err);
    }
}
