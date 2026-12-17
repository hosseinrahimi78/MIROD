import { useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { icons } from "../assets/icons";
import { useField } from "../Components/Auth/useField";
import { clearUser, loadUser, saveUser } from "../Components/Auth/userStorage";
import { validateName } from "../Components/Auth/validators";
import { AccountInfoCard } from "../Components/Profile/AccountInfoCard";
import { BodyMeasurements, emptyBody, getBodyErrors } from "../Components/Profile/BodyMeasurements";
import { SmartPhotoCard } from "../Components/Profile/SmartPhotoCard";
import { isAdminPhone } from "../Config/admin";
import { fetchProfile, fetchSmartPhoto, logoutUser, updateProfile } from "../api/authApi";
import "../Components/Auth/Auth.css";

export function Profile() {
    const navigate = useNavigate();
    const location = useLocation();
    const session = loadUser();
    const [avatar, setAvatar] = useState(null);
    const [fullPhoto, setFullPhoto] = useState(null);
    const [avatarRemoved, setAvatarRemoved] = useState(false);
    const [smartPhotoRemoved, setSmartPhotoRemoved] = useState(false);
    const [body, setBody] = useState(emptyBody);
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [notice] = useState(location.state?.notice || "");
    const [serverError, setServerError] = useState("");
    const [success, setSuccess] = useState("");
    const name = useField({ validate: validateName });
    const { phone = "" } = session;

    useEffect(() => {
        let cancelled = false;
        if (!session.token) { setLoading(false); return; }
        fetchProfile(session.token)
            .then(async (profile) => {
                const privatePhotoUrl = profile.smartPhoto ? await fetchSmartPhoto(session.token).catch(() => null) : null;
                if (cancelled) { if (privatePhotoUrl) URL.revokeObjectURL(privatePhotoUrl); return; }
                name.setValue(profile.name || "");
                setAvatar(profile.avatar ? { url: profile.avatar } : null);
                setFullPhoto(privatePhotoUrl ? { url: privatePhotoUrl, private: true } : null);
                setAvatarRemoved(false);
                setSmartPhotoRemoved(false);
                setBody({ ...emptyBody, ...(profile.body || {}) });
                saveUser({ ...profile, token: session.token });
            })
            .catch((error) => {
                if (cancelled) return;
                if (error.code === "UNAUTHORIZED" || error.code === "SESSION_EXPIRED") {
                    clearUser();
                    navigate("/login", { replace: true });
                    return;
                }
                setServerError(error.message);
            })
            .finally(() => !cancelled && setLoading(false));
        return () => { cancelled = true; };
    // name.setValue is a stable state setter; only load once for this session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [session.token]);

    useEffect(() => () => {
        if (avatar?.url?.startsWith("blob:")) URL.revokeObjectURL(avatar.url);
    }, [avatar]);

    useEffect(() => () => {
        if (fullPhoto?.url?.startsWith("blob:")) URL.revokeObjectURL(fullPhoto.url);
    }, [fullPhoto]);

    const updateBody = (key, value) => setBody((current) => ({ ...current, [key]: value }));

    const handleSave = async () => {
        setSubmitted(true); name.touch(); setServerError(""); setSuccess("");
        if (!name.isValid || Object.keys(getBodyErrors(body)).length > 0) return;
        if (!session.token) { setServerError("نشست ورود پیدا نشد؛ دوباره وارد حساب شوید."); return; }
        setSaving(true);
        try {
            const profile = await updateProfile(session.token, {
                name: name.value.trim(), body,
                avatarFile: avatar?.file,
                smartPhotoFile: fullPhoto?.file,
                removeAvatar: avatarRemoved && !avatar,
                removeSmartPhoto: smartPhotoRemoved && !fullPhoto,
            });
            setAvatar(profile.avatar ? { url: profile.avatar } : null);
            if (!profile.smartPhoto) setFullPhoto(null);
            setAvatarRemoved(false);
            setSmartPhotoRemoved(false);
            setBody({ ...emptyBody, ...(profile.body || {}) });
            saveUser({ ...profile, token: session.token });
            setSuccess("اطلاعات پروفایل با موفقیت ذخیره شد.");
        } catch (error) { setServerError(error.message); }
        finally { setSaving(false); }
    };

    const handleLogout = async () => {
        try { await logoutUser(session.token); } catch { /* local logout must still work if the server is offline */ }
        clearUser();
        navigate("/login", { replace: true });
    };

    if (!phone) return <Navigate to="/login" replace />;
    if (isAdminPhone(phone)) return <Navigate to="/admin" replace />;
    if (!session.token) return <Navigate to="/login" replace />;
    if (loading) return <main dir="rtl" className="profile-page"><p className="text-center font-inter text-sm text-ashen">در حال دریافت اطلاعات پروفایل...</p></main>;

    return (
        <main dir="rtl" className="profile-page">
            <header className="text-center">
                <h1 className="font-titr text-xl text-dark-brown md:text-3xl">پروفایل و اطلاعات شخصی</h1>
                <p className="mt-2 font-inter text-xs text-ashen">اطلاعات خود را تکمیل کنید تا تجربه شخصی‌تر و دقیق‌تری داشته باشید.</p>
            </header>
            {notice && <p role="status" className="mx-auto mt-5 max-w-6xl rounded-xl border border-amber-300 bg-amber-50 p-3 font-inter text-xs leading-6 text-amber-900">{notice}</p>}
            {serverError && <p role="alert" className="mx-auto mt-4 max-w-6xl rounded-xl bg-red-50 p-3 font-inter text-xs text-red-700">{serverError}</p>}
            <div className="profile-grid">
                <AccountInfoCard photo={avatar} onPhotoChange={(value) => { setAvatar(value); setAvatarRemoved(!value); }} nameField={name} phone={phone} onLogout={handleLogout} />
                <SmartPhotoCard photo={fullPhoto} onChange={(value) => { setFullPhoto(value); setSmartPhotoRemoved(!value); }} />
            </div>
            <div className="mx-auto mt-4 max-w-6xl">
                <BodyMeasurements body={body} onChange={updateBody} showErrors={submitted} />
            </div>
            <div className="mx-auto mt-6 flex max-w-6xl flex-col items-center gap-3">
                {success && <p role="status" className="font-inter text-xs text-green-700">{success}</p>}
                <button type="button" onClick={handleSave} disabled={saving} className="auth-btn-outline !w-auto gap-2 px-10 disabled:opacity-50">
                    <img src={icons.save} alt="" className="h-5 w-5" />
                    {saving ? "در حال ذخیره..." : "ذخیره اطلاعات"}
                </button>
                <p className="font-inter text-[11px] text-ashen">سن و جنسیت برای استفاده از قابلیت‌های هوشمند ضروری‌اند؛ سایر اندازه‌ها اختیاری هستند.</p>
            </div>
        </main>
    );
}
