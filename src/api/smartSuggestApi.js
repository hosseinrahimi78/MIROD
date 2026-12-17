import { loadUser } from "../Components/Auth/userStorage";

const API = import.meta.env.VITE_API_URL ?? "";

export async function requestSmartSuggestions(file) {
    const user = loadUser();
    if (!user.token) throw new Error("برای استفاده از پیشنهاد هوشمند ابتدا وارد حساب کاربری شوید.");

    const form = new FormData();
    form.append("photo", file);
    const response = await fetch(`${API}/api/smart/suggestions`, {
        method: "POST",
        headers: { Authorization: `Bearer ${user.token}` },
        body: form,
    });

    let payload = {};
    try { payload = await response.json(); } catch { /* handled below */ }
    if (!response.ok) throw new Error(payload.error || "ساخت پیشنهادهای هوشمند انجام نشد؛ دوباره تلاش کنید.");
    if (!Array.isArray(payload.styles) || payload.styles.length < 2) {
        throw new Error("تعداد استایل‌های پیشنهادی کافی نیست؛ لطفاً دوباره تلاش کنید.");
    }
    return payload;
}
