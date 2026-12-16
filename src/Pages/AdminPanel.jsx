import { useState } from "react";
import { Navigate, useNavigate } from "react-router";
import { ItemsList } from "../Components/Admin/ItemsList";
import { ManualItemCard } from "../Components/Admin/ManualItemCard";
import { SmartItemCard } from "../Components/Admin/SmartItemCard";
import { StyleBuilderCard } from "../Components/Admin/StyleBuilderCard";
import { StylesList } from "../Components/Admin/StylesList";
import { clearUser, loadUser } from "../Components/Auth/userStorage";
import { isAdminPhone } from "../Config/admin";
import "../Components/Admin/Admin.css";

/*
  The admin panel: two columns (one column on a small screen).
    right: add an item with the AI, build a full style, the list of styles
    left:  add an item by hand, the list of items
  What the admin adds here is also on its own page (the Build page, the Trend page); the lists show the same data,
  and reload when something was added (the "version" numbers below).
*/
export function AdminPanel() {
    const navigate = useNavigate();
    const [itemsVersion, setItemsVersion] = useState(0);
    const [stylesVersion, setStylesVersion] = useState(0);

    // only the admin phone may see this page (the real check must also be done by the backend)
    if (!isAdminPhone(loadUser().phone)) return <Navigate to="/login" replace />;

    const handleLogout = () => {
        clearUser();
        navigate("/login");
    };

    return (
        <main dir="rtl" className="admin-page">
            <h1 className="admin-heading">پنل ادمین و مدیریت</h1>

            <div className="admin-columns">
                <div className="admin-column">
                    <SmartItemCard onAdded={() => setItemsVersion((v) => v + 1)} />
                    <StyleBuilderCard onKept={() => setStylesVersion((v) => v + 1)} />
                    <StylesList reloadToken={stylesVersion} />
                </div>
                <div className="admin-column">
                    <ManualItemCard onAdded={() => setItemsVersion((v) => v + 1)} />
                    <ItemsList reloadToken={itemsVersion} />
                </div>
            </div>

            <button type="button" className="admin-logout" onClick={handleLogout}>
                خروج از حساب مدیریت
            </button>
        </main>
    );
}
