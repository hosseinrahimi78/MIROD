import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { AuthCard } from "../Components/Auth/AuthCard";
import { FieldError } from "../Components/Auth/Fields";
import { OtpInput } from "../Components/Auth/OtpInput";
import { useCountdown } from "../Components/Auth/useCountdown";
import { saveUser } from "../Components/Auth/userStorage";
import { isAdminPhone } from "../Config/admin";
import { loginRegisteredUser, registerNewUser } from "../api/authApi";

const CODE_LENGTH = 5;
export function VerifyCode() {
    const navigate = useNavigate();
    const { state } = useLocation();
    const [digits, setDigits] = useState(Array(CODE_LENGTH).fill(""));
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const timer = useCountdown(120);
    if (!state?.phone) return <Navigate to="/login" replace />;

    const handleChange = (next) => { setDigits(next); setError(""); };
    const handleSubmit = async (event) => {
        event.preventDefault();
        if (digits.join("").length < CODE_LENGTH) { setError("کد تایید ۵ رقمی را کامل وارد کنید."); return; }
        if (loading) return;
        setLoading(true); setError("");
        try {
            // Deliberately keep the existing development OTP behavior: any complete 5 digits pass.
            if (isAdminPhone(state.phone) || state.mode === "admin") {
                saveUser({ phone: state.phone, name: "مدیر", role: "admin" });
                navigate("/admin", { replace: true });
                return;
            }
            const result = state.mode === "signup"
                ? await registerNewUser({ phone: state.phone, name: state.name, avatarFile: state.avatarFile })
                : await loginRegisteredUser(state.phone);
            saveUser({ ...result.user, token: result.token });
            navigate(state.next || "/profile", { replace: true });
        } catch (err) { setError(err.message); }
        finally { setLoading(false); }
    };
    const resend = () => { setDigits(Array(CODE_LENGTH).fill("")); setError(""); timer.restart(); };

    return (
        <AuthCard title="کد تایید را وارد کنید" onBack={() => navigate(-1)} onSubmit={handleSubmit} subtitle={<>کد به شماره <span dir="ltr">{state.phone}</span> ارسال شد.<br />دریافت نکردید؟ {timer.left > 0 ? <span className="text-brown">{timer.label}</span> : <button type="button" className="auth-link" onClick={resend}>ارسال مجدد</button>}</>}>
            <OtpInput value={digits} onChange={handleChange} error={Boolean(error)} />
            <div className="flex justify-center"><FieldError>{error}</FieldError></div>
            <button type="submit" className="auth-btn" disabled={loading}>{loading ? "در حال ثبت..." : "تایید و ادامه"}</button>
        </AuthCard>
    );
}
