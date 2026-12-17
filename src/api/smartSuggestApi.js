import { loadUser } from "../Components/Auth/userStorage";

const API = import.meta.env.VITE_API_URL ?? "";

export async function requestSmartSuggestions(file, mode = "all") {
    const user = loadUser();
    if (!user.token) throw new Error("برای استفاده از پیشنهاد هوشمند ابتدا وارد حساب کاربری شوید.");
    if (!["best", "all"].includes(mode)) throw new Error("نوع درخواست پیشنهاد معتبر نیست.");
    const form = new FormData();
    // Send mode before the file so multer receives the field with the upload.
    form.append("mode", mode);
    form.append("photo", file);
    const response = await fetch(`${API}/api/smart/suggestions`, {
        method: "POST",
        headers: { Authorization: `Bearer ${user.token}` },
        body: form,
    });
    let payload = {};
    try { payload = await response.json(); } catch { /* handled below */ }
    if (!response.ok) throw new Error(payload.error || "ساخت پیشنهادهای هوشمند انجام نشد؛ دوباره تلاش کنید.");
    const validCount = mode === "best"
        ? Array.isArray(payload.styles) && payload.styles.length === 1
        : Array.isArray(payload.styles) && payload.styles.length >= 2 && payload.styles.length <= 5;
    if (!validCount || payload.mode !== mode) {
        throw new Error("پاسخ پیشنهاد هوشمند با نوع درخواست هماهنگ نیست؛ لطفاً دوباره تلاش کنید.");
    }
    return payload;
}
