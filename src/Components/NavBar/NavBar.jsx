import { useState, useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { useAccountPath } from "../Auth/useAccountPath";
import "../../General.css";
import "./NavBar.css";
import hangerIcon from "../../assets/icons/nav/hanger.png";
import lineIcon from "../../assets/icons/nav/line.png";
import searchIcon from "../../assets/icons/nav/search.png";
import guestProfileIcon from "../../assets/icons/nav/user-guest.png";
import authProfileIcon from "../../assets/icons/nav/user-auth.png";
import loggedInProfileIcon from "../../assets/icons/nav/user-logged-in.png";
import adminProfileIcon from "../../assets/icons/nav/user-admin.png";
import { loadUser, USER_CHANGE_EVENT } from "../Auth/userStorage";
import { isAdminPhone } from "../../Config/admin";
import homeIcon from "../../assets/icons/nav/home-active.png";
import trendIcon from "../../assets/icons/nav/fire-gray.png";
import sparkleIcon from "../../assets/icons/nav/sparkle.png";
import heartIcon from "../../assets/icons/nav/heart.png";
import infoIcon from "../../assets/icons/nav/info.png";

const menuItems = [
    { label: "خانه", to: "/", icon: homeIcon },
    { label: "ترندها", to: "/trends", icon: trendIcon },
    { label: "ساخت استایل",to:"/build", icon: hangerIcon },
    { label: "پیشنهاد هوشمند",to:"/smart", icon: sparkleIcon },
    { label: "مورد علاقه",to:"/favorites", icon: heartIcon },
    { label: "درباره ما", icon: infoIcon },
];

export function NavBar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const { pathname } = useLocation();
    const accountPath = useAccountPath(); // /login, /admin or /profile
    const [account, setAccount] = useState(loadUser);
    useEffect(() => {
        const refresh = () => setAccount(loadUser());
        window.addEventListener(USER_CHANGE_EVENT, refresh);
        window.addEventListener("storage", refresh);
        return () => {
            window.removeEventListener(USER_CHANGE_EVENT, refresh);
            window.removeEventListener("storage", refresh);
        };
    }, []);
    const isAuthPage = ["/login", "/signup", "/verify"].includes(pathname);
    const accountIcon = isAuthPage
        ? authProfileIcon
        : account.phone && isAdminPhone(account.phone) && pathname.startsWith("/admin")
            ? adminProfileIcon
            : account.phone && (isAdminPhone(account.phone) || account.token)
                ? (account.avatar || loggedInProfileIcon)
                : guestProfileIcon;

    const closeMenu = () => setMenuOpen(false);
    const isActive = (to) =>
        to === "/" ? pathname === "/" : pathname.startsWith(to);

    return (
        <>
            <header className="navbar-header bg-cream-light">
                <div className="mobile-navbar">
                    <button
                        type="button"
                        className="mobile-header-button"
                        aria-label="جستجو"
                    >
                        <img src={searchIcon} alt="" className="imgIcons" />
                    </button>

                    <Link to="/" className="navbar-logo">MIROD</Link>
                    <button
                        type="button"
                        className="mobile-header-button"
                        aria-label="باز کردن منو"
                        aria-expanded={menuOpen}
                        onClick={() => setMenuOpen(true)}
                    >
                        <img src={lineIcon} alt="" className="imgIcons" />
                    </button>
                </div>
                <div className="desktop-navbar">
                    <div className="desktop-search-area">
                        <Link to={accountPath} aria-label="پروفایل">
                            <img src={accountIcon} alt="" className={`imgIcons ${account.avatar && !isAuthPage ? "rounded-full object-cover" : ""}`} />
                        </Link>

                        <div className="desktop-search-divider" />

                        <div className="desktop-search">
                            <img src={searchIcon} alt="" />
                            <input
                                type="text"
                                placeholder="...جستجوی برند ها، آیتم ها و استایل ها"
                            />
                        </div>
                    </div>

                    <div className="desktop-navigation">
                        <ul className="navbar-list">
                            {menuItems.map((item) => {
                                const active = item.to && isActive(item.to);

                                return (
                                    <li
                                        key={item.label}
                                        className={`relative ${active ? "desktop-active" : ""}`}
                                    >
                                        {item.to ? (
                                            <Link
                                                to={item.to}
                                                aria-current={active ? "page" : undefined}
                                                className="after:absolute after:inset-0 after:content-['']"
                                            >
                                                {item.label}
                                            </Link>
                                        ) : (
                                            item.label
                                        )}
                                    </li>
                                );
                            })}
                        </ul>

                        <Link to="/" className="navbar-logo">MIROD</Link>
                    </div>
                </div>
            </header>
            {menuOpen && (
                <div
                    className="mobile-menu-overlay"
                    onClick={closeMenu}
                />
            )}
            <aside
                id="mobile-navigation"
                className={`mobile-menu ${menuOpen ? "mobile-menu-open" : ""}`}
                aria-hidden={!menuOpen}
                inert={!menuOpen}
            >
                <div className="mobile-menu-header">
                    <button
                        type="button"
                        className="mobile-close-button"
                        aria-label="بستن منو"
                        onClick={closeMenu}
                    >
                        ×
                    </button>

                    <Link to="/" className="navbar-logo" onClick={closeMenu}>MIROD</Link>
                </div>

                <nav className="mobile-menu-navigation" aria-label="منوی اصلی">
                    {menuItems.map((item) =>
                        item.to ? (
                            <NavLink
                                key={item.label}
                                to={item.to}
                                end={item.to === "/"}
                                onClick={closeMenu}
                                className={({ isActive }) =>
                                    `mobile-menu-item ${isActive ? "mobile-menu-item-active" : ""}`
                                }
                            >
                                {({ isActive }) => (
                                    <>
                                        <span>{item.label}</span>
                                        <DrawerIcon
                                            src={isActive && item.activeIcon ? item.activeIcon : item.icon}
                                        />
                                    </>
                                )}
                            </NavLink>
                        ) : (
                            <a
                                key={item.label}
                                href="#"
                                className="mobile-menu-item"
                                onClick={closeMenu}
                            >
                                <span>{item.label}</span>
                                <DrawerIcon src={item.icon} />
                            </a>
                        )
                    )}
                </nav>

                <div className="mobile-menu-divider" />

                <Link
                    to={accountPath}
                    className="mobile-menu-item mobile-login-item"
                    onClick={closeMenu}
                >
                    <span>{{ "/login": "ورود / ثبت نام", "/admin": "پنل مدیریت" }[accountPath] ?? "حساب کاربری"}</span>
                    <img src={accountIcon} alt="" className={account.avatar && !isAuthPage ? "rounded-full object-cover" : ""} />
                </Link>
            </aside>
        </>
    );
}

function DrawerIcon({ src }) {
    return <img src={src} alt="" className="drawer-icon" />;
}
