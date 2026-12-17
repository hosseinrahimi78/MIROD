const API = import.meta.env.VITE_API_URL ?? "";

async function request(path, options = {}) {
    const response = await fetch(`${API}${path}`, options);
    if (response.status === 204) return null;
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        const error = new Error(data.error || "ارتباط با سرور برقرار نشد.");
        error.code = data.code;
        throw error;
    }
    return data;
}

export async function checkRegisteredPhone(phone) {
    return request(`/api/auth/check-phone?phone=${encodeURIComponent(phone)}`);
}

export async function loginRegisteredUser(phone) {
    const data = await request("/api/auth/login", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone }),
    });
    return { ...data, user: withAbsolutePhotos(data.user) };
}

export async function registerNewUser({ phone, name, avatarFile }) {
    const form = new FormData();
    form.append("phone", phone);
    form.append("name", name);
    if (avatarFile) form.append("photo", avatarFile);
    const data = await request("/api/auth/register", { method: "POST", body: form });
    return { ...data, user: withAbsolutePhotos(data.user) };
}

export async function fetchProfile(token) {
    const data = await request("/api/profile", { headers: { Authorization: `Bearer ${token}` } });
    return withAbsolutePhotos(data);
}

export async function fetchSmartPhoto(token) {
    const response = await fetch(`${API}/api/profile/smart-photo`, { headers: { Authorization: `Bearer ${token}` } });
    if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        const error = new Error(data.error || "دریافت تصویر هوشمند پرو ممکن نشد.");
        error.code = data.code;
        throw error;
    }
    return URL.createObjectURL(await response.blob());
}

export async function updateProfile(token, { name, body, avatarFile, smartPhotoFile, removeAvatar, removeSmartPhoto }) {
    const form = new FormData();
    form.append("name", name);
    form.append("body", JSON.stringify(body));
    if (avatarFile) form.append("avatar", avatarFile);
    if (smartPhotoFile) form.append("smartPhoto", smartPhotoFile);
    if (removeAvatar) form.append("removeAvatar", "true");
    if (removeSmartPhoto) form.append("removeSmartPhoto", "true");
    const data = await request("/api/profile", { method: "PATCH", headers: { Authorization: `Bearer ${token}` }, body: form });
    return withAbsolutePhotos(data);
}

export async function logoutUser(token) {
    if (!token) return;
    await request("/api/auth/logout", { method: "POST", headers: { Authorization: `Bearer ${token}` } });
}

function withAbsolutePhotos(user) {
    return {
        ...user,
        avatar: user.avatar ? `${API}${user.avatar}` : null,
        smartPhoto: Boolean(user.smartPhoto),
    };
}
