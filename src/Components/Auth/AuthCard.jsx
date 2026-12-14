import { icons } from "../../assets/icons";
import "./Auth.css";

// White card used by login, signup and verify pages. onBack adds the arrow at the left.
export function AuthCard({ title, subtitle, onBack, onSubmit, children }) {
    return (
        <main dir="rtl" className="auth-page">
            <form className="auth-card" onSubmit={onSubmit} noValidate>
                {onBack && (
                    <button type="button" className="auth-back" onClick={onBack} aria-label="بازگشت">
                        <img src={icons.nextBlack} alt="" className="h-6 w-6 rotate-180" />
                    </button>
                )}
                <h1 className="auth-title">{title}</h1>
                {subtitle && <p className="auth-sub">{subtitle}</p>}
                {children}
            </form>
        </main>
    );
}
