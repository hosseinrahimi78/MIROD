import { Navigate, useNavigate } from "react-router";
import { AdminHeader } from "../Components/Admin/AdminHeader";
import { ManualItemCard } from "../Components/Admin/ManualItemCard";
import { SmartItemCard } from "../Components/Admin/SmartItemCard";
import { StyleBuilderCard } from "../Components/Admin/StyleBuilderCard";
import { clearUser, loadUser } from "../Components/Auth/userStorage";
import { isAdminPhone } from "../Config/admin";
import "../Components/Admin/Admin.css";

export function AdminPanel() {
    const navigate = useNavigate();

    // only the admin phone may see this page (the real check must also be done by the backend)
    if (!isAdminPhone(loadUser().phone)) return <Navigate to="/login" replace />;

    const handleLogout = () => {
        clearUser();
        navigate("/login");
    };

    return (
        <main dir="rtl" className="admin-page">


            <div className="admin-main">
                <div className="admin-grid">
                    <SmartItemCard />
                    <ManualItemCard />
                </div>

                <StyleBuilderCard />

                <button type="button" className="admin-btn mx-auto max-w-sm" onClick={handleLogout}>
                    خروج از حساب مدیریت
                </button>
            </div>
        </main>
    );
}
