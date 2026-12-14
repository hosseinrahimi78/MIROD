import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { AuthCard } from "../Components/Auth/AuthCard";
import { FieldError } from "../Components/Auth/Fields";
import { OtpInput } from "../Components/Auth/OtpInput";
import { useCountdown } from "../Components/Auth/useCountdown";
import { saveUser } from "../Components/Auth/userStorage";
import { isAdminPhone } from "../Config/admin";

const CODE_LENGTH = 5;

export function VerifyCode() {
    const navigate = useNavigate();
    const { state } = useLocation();
    const [digits, setDigits] = useState(Array(CODE_LENGTH).fill(""));
    const [error, setError] = useState("");
    const timer = useCountdown(120);

    // opened directly without a phone number -> back to login
    if (!state?.phone) return <Navigate to="/login" replace />;

    const handleChange = (next) => {
        setDigits(next);
        setError("");
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        const code = digits.join("");

        if (code.length < CODE_LENGTH) {
            setError("کد تایید ۵ رقمی را کامل وارد کنید.");
            return;
        }

        // TODO: check `code` with the backend. On a wrong code: setError("کد وارد شده نادرست است.")
        saveUser({ phone: state.phone, name: state.name });

        // the admin number always goes to the admin panel
        const next = isAdminPhone(state.phone) ? "/admin" : state.next ?? "/profile";
        navigate(next, { replace: true });
    };

    const resend = () => {
        // TODO: ask the backend for a new code
        setDigits(Array(CODE_LENGTH).fill(""));
        setError("");
        timer.restart();
    };

    return (
        <AuthCard
            title="کد تایید را وارد کنید"
            onBack={() => navigate(-1)}
            onSubmit={handleSubmit}
            subtitle={
                <>
                    کد به شماره <span dir="ltr">{state.phone}</span> ارسال شد.
                    <br />
                    دریافت نکردید؟{" "}
                    {timer.left > 0 ? (
                        <span className="text-brown">{timer.label}</span>
                    ) : (
                        <button type="button" className="auth-link" onClick={resend}>ارسال مجدد</button>
                    )}
                </>
            }
        >
            <OtpInput value={digits} onChange={handleChange} error={Boolean(error)} />
            <div className="flex justify-center"><FieldError>{error}</FieldError></div>
            <button type="submit" className="auth-btn">تایید و عضویت</button>
        </AuthCard>
    );
}
