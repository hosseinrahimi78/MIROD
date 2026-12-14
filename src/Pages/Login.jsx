import { Link, Navigate, useNavigate } from "react-router";
import { AuthCard } from "../Components/Auth/AuthCard";
import { TextField } from "../Components/Auth/Fields";
import { useField } from "../Components/Auth/useField";
import { useAccountPath } from "../Components/Auth/useAccountPath";
import { digitsOnly, validatePhone } from "../Components/Auth/validators";
import { isAdminPhone } from "../Config/admin";

export function Login() {
    const navigate = useNavigate();
    const phone = useField({ sanitize: (v) => digitsOnly(v, 11), validate: validatePhone });
    const accountPath = useAccountPath();

    // already logged in (remembered): no need to log in again
    if (accountPath !== "/login") return <Navigate to={accountPath} replace />;

    const handleSubmit = (event) => {
        event.preventDefault();
        phone.touch();
        if (!phone.isValid) return;

        // TODO: ask the backend to send a code to phone.value
        // The admin number opens the admin panel after the code is verified.
        navigate("/verify", {
            state: { phone: phone.value, next: isAdminPhone(phone.value) ? "/admin" : "/profile" },
        });
    };

    return (
        <AuthCard
            title="ورود به حساب کاربری"
            subtitle={<>هنوز ثبت نام نکرده اید؟ <Link to="/signup" className="auth-link">ثبت نام</Link></>}
            onSubmit={handleSubmit}
        >
            <TextField
                label="شماره موبایل خود را وارد کنید."
                placeholder="شماره موبایل"
                inputMode="numeric"
                autoComplete="tel"
                error={phone.error}
                valid={phone.valid}
                {...phone.props}
            />
            <button type="submit" className="auth-btn">ادامه ورود به حساب</button>
        </AuthCard>
    );
}
