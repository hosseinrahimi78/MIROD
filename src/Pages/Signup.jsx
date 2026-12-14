import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { AuthCard } from "../Components/Auth/AuthCard";
import { AvatarPicker } from "../Components/Auth/AvatarPicker";
import { TextField } from "../Components/Auth/Fields";
import { useField } from "../Components/Auth/useField";
import { digitsOnly, validateName, validatePhone } from "../Components/Auth/validators";
import { isAdminPhone } from "../Config/admin";

export function Signup() {
    const navigate = useNavigate();
    const [photo, setPhoto] = useState(null);
    const name = useField({ validate: validateName });
    const phone = useField({ sanitize: (v) => digitsOnly(v, 11), validate: validatePhone });

    const handleSubmit = (event) => {
        event.preventDefault();
        name.touch();
        phone.touch();
        if (!name.isValid || !phone.isValid) return;

        // TODO: send name, phone and photo?.file to the backend, then ask it to send the code
        navigate("/verify", {
            state: {
                phone: phone.value,
                name: name.value,
                next: isAdminPhone(phone.value) ? "/admin" : "/profile",
            },
        });
    };

    return (
        <AuthCard
            title="ساخت حساب کاربری جدید"
            subtitle={<>قبلا ثبت نام کرده اید؟ <Link to="/login" className="auth-link">وارد شوید</Link></>}
            onSubmit={handleSubmit}
        >
            <AvatarPicker photo={photo} onChange={setPhoto} />
            <TextField
                required
                label="نام و نام‌خانوادگی خود را وارد کنید"
                placeholder="نام و نام خانوادگی"
                autoComplete="name"
                error={name.error}
                valid={name.valid}
                {...name.props}
            />
            <TextField
                required
                label="شماره موبایل خود را وارد کنید"
                placeholder="شماره موبایل"
                inputMode="numeric"
                autoComplete="tel"
                error={phone.error}
                valid={phone.valid}
                {...phone.props}
            />
            <button type="submit" className="auth-btn">تایید و عضویت</button>
        </AuthCard>
    );
}
