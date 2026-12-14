// All the rules and error messages live here, so every page shows the same text.

const FA = "۰۱۲۳۴۵۶۷۸۹";
const AR = "٠١٢٣٤٥٦٧٨٩";

// Persian / Arabic digits -> 0-9 (users often type Persian digits)
export const toEnglishDigits = (text = "") =>
    text.replace(/[۰-۹٠-٩]/g, (d) => String(FA.includes(d) ? FA.indexOf(d) : AR.indexOf(d)));

// keeps digits only and cuts the text to maxLength
export const digitsOnly = (text, maxLength = 99) =>
    toEnglishDigits(text).replace(/\D/g, "").slice(0, maxLength);

export const validatePhone = (value) => {
    if (!value) return "لطفاً شماره موبایل را وارد کنید.";
    if (!/^09\d{9}$/.test(value)) return "شماره موبایل نامعتبر است! شماره ۱۱ رقمی معتبر وارد کنید.";
    return "";
};

export const validateName = (value) => {
    const text = value.trim();
    if (!text) return "لطفاً نام و نام‌خانوادگی را وارد کنید.";
    if (!/^[\p{L}\s\u200c]{3,40}$/u.test(text)) return "نام معتبر نیست؛ فقط حروف (بدون عدد) و حداقل ۳ حرف مجاز است.";
    return "";
};

// optional numeric field: empty is fine, otherwise it must be inside min..max
export const validateRange = (value, min, max, label) => {
    if (value === "") return "";
    const n = Number(value);
    return n < min || n > max ? `${label} باید عددی بین ${min} تا ${max} باشد.` : "";
};

// used for profile photos: returns an error message or ""
export const validateImage = (file) => {
    if (!file.type.startsWith("image/")) return "فقط فایل تصویری مجاز است.";
    if (file.size > 5 * 1024 * 1024) return "حجم عکس باید کمتر از ۵ مگابایت باشد.";
    return "";
};
