import { subOptions } from "../data/buildFilters";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// TODO: send the photo to the AI and return what it found in the picture.
// The answer must only use values of the menus (data/buildFilters.js): category, genders, ages, seasons, style, material,
// and color = the hex value of the palette (e.g. "#1f2a5a"). Anything else is refused by validateItem.
// If the AI fails, throw an ApiError (see below) with a clear code, e.g. new ApiError("AI_FAILED").
export async function analyzeItemPhoto(file) {
    console.log("TODO: send to the AI:", file.name);
    await wait(800);
    return {
        name: "کت بلیزر سرمه‌ای",
        category: subOptions.clothes[5], // must be one of the items of the category list
        genders: ["آقا"],
        ages: ["بزرگسال"],
        seasons: ["بهار", "پاییز"],
        style: "اسمارت‌کژوال",
        material: "پشم و بافت",
        color: "#1f2a5a", // the value of "سرمه‌ای" in the color menu (data/buildFilters.js)
    };
}

// Where the backend lives. Empty = same address as the website (the Vite proxy forwards /api to it).
const API = import.meta.env.VITE_API_URL ?? "";

// Only needed when the backend has an ADMIN_KEY (see backend/.env.example)
const adminHeaders = import.meta.env.VITE_ADMIN_KEY ? { "x-admin-key": import.meta.env.VITE_ADMIN_KEY } : {};

/*
  ERRORS
  Every failure becomes an ApiError with a CODE, so the admin sees what is wrong, e.g.
  "برای رده سنی انتخاب‌شده محصول کافی نیست ... (کد خطا: NO_PRODUCTS_FOR_AGE)".
  - The backend answers failures as JSON:  { "error": "text", "code": "NO_PRODUCTS_FOR_AGE" }
    (the codes are listed at the top of backend/src/errors.js)
  - The text of the backend is shown. The list below is used when the backend sent only a code, and for the
    problems that the website itself finds (no internet, no JSON, too slow ...).
*/
const errorMessages = {
    // found in the browser
    NETWORK: "ارتباط با سرور برقرار نشد؛ اینترنت یا روشن بودن بک‌اند را بررسی کنید.",
    SERVER_DOWN: "بک‌اند در دسترس نیست یا خاموش است؛ در پوشه backend دستور npm run dev را اجرا کنید.",
    BAD_RESPONSE: "پاسخ سرور قابل خواندن نبود (خطای داخلی بک‌اند یا آدرس API اشتباه است).",
    TIMEOUT: "ساخت بیش از حد طول کشید و متوقف شد؛ دوباره تلاش کنید.",
    // sent by the backend
    UNAUTHORIZED: "دسترسی مدیریت تأیید نشد؛ مقدار VITE_ADMIN_KEY با ADMIN_KEY بک‌اند یکی نیست.",
    VALIDATION: "اطلاعات فرم معتبر نیست.",
    INVALID_REQUEST: "درخواست معتبر نبود.",
    INVALID_HINT: "یکی از انتخاب‌های ساخت استایل (جنسیت، رده سنی، فصل، مناسبت) معتبر نیست.",
    BUSY: "یک استایل در حال ساخت است؛ چند لحظه صبر کنید.",
    PRODUCT_NOT_FOUND: "این محصول دیگر وجود ندارد.",
    PAYLOAD_TOO_LARGE: "حجم عکس بیش از حد مجاز است؛ عکس کوچک‌تری انتخاب کنید.",
    NOT_FOUND: "مورد خواسته‌شده در سرور پیدا نشد (آدرس API اشتباه است یا بک‌اند قدیمی است).",
    STYLE_NOT_FOUND: "این استایل دیگر وجود ندارد (قبلاً ارسال یا حذف شده است).",
    NO_PRODUCTS: "هنوز محصولی در پایگاه داده نیست؛ اول چند محصول اضافه کنید.",
    NO_PRODUCTS_FOR_AGE: "برای رده سنی انتخاب‌شده محصول کافی در پایگاه داده نیست؛ محصول مناسب این رده اضافه کنید یا رده سنی را روی «خودکار» بگذارید.",
    NOT_ENOUGH_PRODUCTS: "محصول کافی برای ساخت یک ست کامل (لباس، شلوار، کفش) پیدا نشد؛ محصول بیشتری اضافه کنید یا فیلترها را روی «خودکار» بگذارید.",
    AI_FAILED: "سرویس هوش مصنوعی خطا داد؛ کمی بعد دوباره تلاش کنید.",
    AI_UNREACHABLE: "ارتباط با سرویس هوش مصنوعی برقرار نشد.",
    AI_AUTH: "کلید API هوش مصنوعی پذیرفته نشد؛ GAPGPT_API_KEY را در backend/.env بررسی کنید.",
    AI_RATE_LIMIT: "تعداد درخواست‌های هوش مصنوعی زیاد است؛ کمی بعد دوباره تلاش کنید.",
    AI_CONFIG: "تنظیمات هوش مصنوعی کامل نیست؛ فایل backend/.env را بررسی کنید.",
    PRODUCT_IMAGE_INVALID: "عکس یکی از محصولات برای هوش مصنوعی معتبر نیست.",
    AI_TIMEOUT: "سرویس هوش مصنوعی به‌موقع جواب نداد؛ دوباره تلاش کنید.",
    AI_NO_IMAGE: "هوش مصنوعی عکسی برنگرداند؛ دوباره تلاش کنید.",
    AI_BLOCKED: "هوش مصنوعی ساخت این تصویر را رد کرد (فیلتر ایمنی)؛ دوباره تلاش کنید یا ترکیب دیگری بسازید.",
    AI_QUOTA: "سهمیه یا اعتبار سرویس هوش مصنوعی تمام شده است.",
    AI_BAD_JSON: "جواب هوش مصنوعی ناقص بود؛ دوباره تلاش کنید.",
    IMAGE_SAVE_FAILED: "عکس ساخته شد ولی ذخیره‌اش در سرور انجام نشد.",
    SERVER_ERROR: "خطای داخلی بک‌اند؛ پنجره‌ی ترمینال بک‌اند را ببینید.",
};

// the code when the backend did not send one: guessed from the HTTP status
const codeFromStatus = (status) => {
    if (status === 401 || status === 403) return "UNAUTHORIZED";
    if (status === 404) return "NOT_FOUND";
    if (status === 413) return "PAYLOAD_TOO_LARGE";
    if (status >= 500) return "SERVER_ERROR";
    return "UNKNOWN";
};

export class ApiError extends Error {
    // code: one of the keys above (or any code the backend sends); text: optional, replaces the default text
    constructor(code = "UNKNOWN", text, status = 0) {
        const message = text ?? errorMessages[code] ?? "درخواست انجام نشد.";
        super(code === "UNKNOWN" ? message : `${message} (کد خطا: ${code})`);
        this.code = code;
        this.status = status;
    }
}

// The style is not in the database any more (already sent or deleted)
export const isStyleGone = (error) => error?.code === "STYLE_NOT_FOUND" || error?.code === "NOT_FOUND";

// One place for every request to the backend: adds the admin key, turns every failure into an ApiError.
// timeoutMs: stop waiting after this time (the AI is slow, so only the style builder uses a long one)
async function apiRequest(path, options = {}, timeoutMs = 60000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
        let response;
        try {
            response = await fetch(`${API}${path}`, { ...options, signal: controller.signal, headers: { ...adminHeaders, ...options.headers } });
        } catch (error) {
            throw new ApiError(error?.name === "AbortError" ? "TIMEOUT" : "NETWORK");
        }

        if (response.status === 204) return null; // success with nothing to read

        const data = await response.json().catch(() => null);

        if (!response.ok) {
            // with the dev proxy, a switched-off backend answers 5xx without JSON
            if (data === null && response.status >= 500) throw new ApiError("SERVER_DOWN", undefined, response.status);

            const code = data?.code ?? codeFromStatus(response.status);
            // the text of the backend is the most exact one (e.g. which kinds of product are missing);
            // without it, the text of the list above is used
            throw new ApiError(code, data?.error || undefined, response.status);
        }
        if (data === null) throw new ApiError("BAD_RESPONSE", undefined, response.status);
        return data;
    } finally {
        clearTimeout(timer);
    }
}

// POST the new product (fields + photo) to the backend.
export function addProduct({ photo, genders, ages, seasons, economic, luxury, ...fields }) {
    const body = new FormData(); // a form with a file inside
    Object.entries(fields).forEach(([key, value]) => body.append(key, value));
    body.append("genders", JSON.stringify(genders)); // ["آقا"], ["خانوم"] or both
    body.append("ages", JSON.stringify(ages)); // any of "بزرگسال", "نوجوان", "کودک"
    body.append("seasons", JSON.stringify(seasons));
    body.append("economic", JSON.stringify(economic));
    body.append("luxury", JSON.stringify(luxury));
    body.append("photo", photo);

    // no Content-Type header here: the browser adds the right one for a form with a file
    return apiRequest("/api/products", { method: "POST", body });
}

// Asks the backend to build a style from the products in the database.
// hints = { category?, age?, season?, occasion? } (empty = chosen automatically).
//   category = جنسیت (مردانه / زنانه), age = رده سنی (بزرگسال / نوجوان / کودک)
// Takes up to a minute or two, so it waits longer than the other requests.
export async function generateStyle(hints) {
    const style = await apiRequest("/api/styles/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(hints),
    }, 5 * 60 * 1000);

    // a half-empty answer would show a broken picture, so it is an error
    if (style?.id == null || !style?.image || !Array.isArray(style.items)) throw new ApiError("BAD_RESPONSE");
    return { ...style, imageUrl: `${API}${style.image}` };
}

// The admin agrees: the style goes to the Trend page.
export const keepStyle = (id) => apiRequest(`/api/styles/${id}/keep`, { method: "POST" });

// The admin does not like it: delete the style and its picture.
export const discardStyle = (id) => apiRequest(`/api/styles/${id}`, { method: "DELETE" });

// ---------- the two lists of the admin panel ----------
// A long list is never loaded at once: the backend sends 30 at a time, newest first.
//   before = the id of the last one we already have (the next page starts after it), q = the text of the search box.
// The answer is { total, items, hasMore }; total counts everything that matches the search.
const pageQuery = ({ before, q, limit = 30 }) => {
    const query = new URLSearchParams({ limit });
    if (before) query.set("before", before);
    if (q) query.set("q", q);
    return query.toString();
};

// every picture: `thumb` is the small copy for the lists, `image` the original (used if the small one fails)
const withPictureUrls = (page) => ({
    ...page,
    items: page.items.map((item) => ({ ...item, thumbUrl: `${API}${item.thumb}`, imageUrl: `${API}${item.image}` })),
});

export const fetchProductsPage = (options) => apiRequest(`/api/products/page?${pageQuery(options)}`).then(withPictureUrls);
export const fetchStylesPage = (options) => apiRequest(`/api/styles/page?${pageQuery(options)}`).then(withPictureUrls);

// delete one product (and its photo). The styles made from it keep working: the outfit page skips the missing product.
export const deleteProduct = (id) => apiRequest(`/api/products/${id}`, { method: "DELETE" });
// delete a style that is already on the Trend page (a draft that was not sent is deleted with discardStyle)
export const deleteStyle = discardStyle;

// the product or style is already gone (deleted from another tab...): for a delete, that is the same as success
export const isGone = (error) => ["STYLE_NOT_FOUND", "PRODUCT_NOT_FOUND", "NOT_FOUND"].includes(error?.code);
