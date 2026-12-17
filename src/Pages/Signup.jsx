import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { AuthCard } from "../Components/Auth/AuthCard";
import { AvatarPicker } from "../Components/Auth/AvatarPicker";
import { TextField, FieldError } from "../Components/Auth/Fields";
import { useField } from "../Components/Auth/useField";
import { digitsOnly, validateName, validatePhone } from "../Components/Auth/validators";
import { checkRegisteredPhone } from "../api/authApi";

export function Signup() {
    const navigate = useNavigate();
    const [photo, setPhoto] = useState(null);
    const [serverError, setServerError] = useState("");
    const [loading, setLoading] = useState(false);
    const name = useField({ validate: validateName });
    const phone = useField({ sanitize: (v) => digitsOnly(v, 11), validate: validatePhone });

    const handleSubmit = async (event) => {
        event.preventDefault();
        name.touch(); phone.touch(); setServerError("");
        if (!name.isValid || !phone.isValid || loading) return;
        setLoading(true);
        try {
            const result = await checkRegisteredPhone(phone.value);
            if (result.registered) { setServerError("این شماره قبلاً ثبت‌نام کرده است؛ از بخش ورود استفاده کنید."); return; }
            navigate("/verify", { state: { phone: phone.value, name: name.value.trim(), avatarFile: photo?.file, mode: "signup", next: "/profile" } });
        } catch (error) { setServerError(error.message); }
        finally { setLoading(false); }
    };

    return (
        <AuthCard title="ساخت حساب کاربری جدید" subtitle={<>قبلا ثبت نام کرده اید؟ <Link to="/login" className="auth-link">وارد شوید</Link></>} onSubmit={handleSubmit}>
            <AvatarPicker photo={photo} onChange={setPhoto} />
            <TextField required label="نام و نام‌خانوادگی خود را وارد کنید" placeholder="نام و نام خانوادگی" autoComplete="name" error={name.error} valid={name.valid} {...name.props} />
            <TextField required label="شماره موبایل خود را وارد کنید" placeholder="شماره موبایل" inputMode="numeric" autoComplete="tel" error={phone.error} valid={phone.valid} {...phone.props} />
            <FieldError>{serverError}</FieldError>
            <button type="submit" className="auth-btn" disabled={loading}>{loading ? "در حال بررسی..." : "تایید و عضویت"}</button>
        </AuthCard>
    );
}
