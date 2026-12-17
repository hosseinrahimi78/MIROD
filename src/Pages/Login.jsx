import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { AuthCard } from "../Components/Auth/AuthCard";
import { TextField, FieldError } from "../Components/Auth/Fields";
import { useField } from "../Components/Auth/useField";
import { useAccountPath } from "../Components/Auth/useAccountPath";
import { digitsOnly, validatePhone } from "../Components/Auth/validators";
import { isAdminPhone } from "../Config/admin";
import { checkRegisteredPhone } from "../api/authApi";

export function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const phone = useField({ sanitize: (v) => digitsOnly(v, 11), validate: validatePhone });
    const accountPath = useAccountPath();
    const [serverError, setServerError] = useState("");
    const [loading, setLoading] = useState(false);
    if (accountPath !== "/login") return <Navigate to={accountPath} replace />;

    const handleSubmit = async (event) => {
        event.preventDefault();
        phone.touch(); setServerError("");
        if (!phone.isValid || loading) return;
        setLoading(true);
        try {
            if (!isAdminPhone(phone.value)) {
                const result = await checkRegisteredPhone(phone.value);
                if (!result.registered) {
                    setServerError("این شماره هنوز ثبت‌نام نکرده است. ابتدا از بخش ثبت‌نام حساب بسازید.");
                    return;
                }
            }
            navigate("/verify", { state: { phone: phone.value, mode: isAdminPhone(phone.value) ? "admin" : "login", next: location.state?.next || (isAdminPhone(phone.value) ? "/admin" : "/profile") } });
        } catch (error) { setServerError(error.message); }
        finally { setLoading(false); }
    };

    return (
        <AuthCard title="ورود به حساب کاربری" subtitle={<>هنوز ثبت نام نکرده اید؟ <Link to="/signup" className="auth-link">ثبت نام</Link></>} onSubmit={handleSubmit}>
            <TextField label="شماره موبایل خود را وارد کنید." placeholder="شماره موبایل" inputMode="numeric" autoComplete="tel" error={phone.error} valid={phone.valid} {...phone.props} />
            <FieldError>{serverError}</FieldError>
            <button type="submit" className="auth-btn" disabled={loading}>{loading ? "در حال بررسی..." : "ادامه ورود به حساب"}</button>
        </AuthCard>
    );
}
