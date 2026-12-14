import { Link } from "react-router";
import { icons } from "../../assets/icons";
import "./Admin.css";

export function AdminHeader() {
    return (
        <header className="admin-header">
            <h1 className="admin-title">پنل ادمین و مدیریت</h1>
            <Link to="/" className="navbar-logo justify-self-center">MIROD</Link>
            <img src={icons.avatar} alt="" className="h-9 w-9 justify-self-end md:h-10 md:w-10" />
        </header>
    );
}
