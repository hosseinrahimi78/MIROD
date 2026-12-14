import { NavLink } from "react-router";
import { useAccountPath } from "../Auth/useAccountPath";
import "../../General.css";


import profileIcon from "../../assets/icons/nav/user-gray.png";
import trendIcon from "../../assets/icons/nav/fire-gray.png";
import cameraIcon from "../../assets/icons/nav/camera.png";
import stylesIcon from "../../assets/icons/nav/hanger-gray.png";
import homeIcon from "../../assets/icons/nav/home.png";
import homeActiveIcon from "../../assets/icons/nav/home-active.png";
const tabs = [
    { to: "/profile", label: "پروفایل", icon: profileIcon, activeIcon: profileIcon },
    { to: "/trends", label: "ترندها", icon: trendIcon, activeIcon: trendIcon },
    { to: "/smart", label: "آپلود عکس", icon: cameraIcon, activeIcon: cameraIcon, raised: true },
    { to: "/build", label: "ساخت استایل", icon: stylesIcon, activeIcon: stylesIcon },
    { to: "/", label: "خانه", icon: homeIcon, activeIcon: homeActiveIcon },
];

export function BottomNav() {
    const accountPath = useAccountPath(); // the profile tab opens /login, /admin or /profile
    const items = tabs.map((tab) => (tab.to === "/profile" ? { ...tab, to: accountPath } : tab));

    return (
        <nav
            dir="rtl"
            className="fixed inset-x-0 bottom-0 z-50 flex items-end justify-around rounded-t-3xl bg-cream-light px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-2px_10px_rgba(0,0,0,0.08)] md:hidden"
        >
            {items.map(({ to, label, icon, activeIcon, raised }) => (
                <NavLink
                    key={to}
                    to={to}
                    end={to === "/"}
                    className={({ isActive }) =>
                        `flex flex-1 flex-col items-center gap-1 font-inter text-xs ${
                            isActive ? "text-brown" : "text-ashen"
                        }`
                    }
                >
                    {({ isActive }) => (
                        <>
                            {raised ? (
                                <span className="-mt-8 flex h-16 w-16 items-center justify-center rounded-full bg-brown">
                                    <img src={icon} alt="" className="h-8 w-8" />
                                </span>
                            ) : (
                                <img
                                    src={isActive ? activeIcon : icon}
                                    alt=""
                                    className="h-7 w-7"
                                />
                            )}
                            <span>{label}</span>
                            <span
                                className={`h-0.5 w-10 rounded-full ${
                                    isActive ? "bg-brown" : "bg-transparent"
                                }`}
                            ></span>
                        </>
                    )}
                </NavLink>
            ))}
        </nav>
    );
}
