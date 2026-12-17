import { Link, Navigate, useLocation } from "react-router";
import { loadUser } from "./userStorage";
import { isAdminPhone } from "../../Config/admin";
import "./Auth.css";

export function AiProfileGate({ children }) {
    const location = useLocation();
    const user = loadUser();
    if (!user.phone || (!isAdminPhone(user.phone) && !user.token)) return <Navigate to="/login" replace state={{ next: location.pathname }} />;
    const body = user.body || {};
    const complete = Boolean(body.gender && body.age);
    if (!isAdminPhone(user.phone) && !complete) {
        return (
            <main dir="rtl" className="auth-page flex items-center justify-center">
                <section className="auth-card text-center">
                    <h1 className="auth-title">تکمیل اطلاعات ضروری</h1>
                    <p className="font-inter text-sm leading-7 text-dark-brown">برای اینکه هوش مصنوعی بتواند استایل و مانکن مناسب شما را پیشنهاد دهد، لازم است سن و جنسیت خود را در پروفایل وارد و ذخیره کنید.</p>
                    <Link to="/profile" state={{ notice: "برای استفاده از ساخت استایل و پیشنهاد هوشمند، ابتدا سن و جنسیت خود را تکمیل و ذخیره کنید." }} className="auth-btn">تکمیل اطلاعات پروفایل</Link>
                </section>
            </main>
        );
    }
    return children;
}
