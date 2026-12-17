import { useEffect, useState } from "react";
import { useLocation } from "react-router";
import { isAdminPhone } from "../../Config/admin";
import { loadUser, USER_CHANGE_EVENT } from "./userStorage";

export function useAccountPath() {
    const location = useLocation();
    const [user, setUser] = useState(loadUser);
    useEffect(() => {
        const refresh = () => setUser(loadUser());
        window.addEventListener(USER_CHANGE_EVENT, refresh);
        window.addEventListener("storage", refresh);
        return () => {
            window.removeEventListener(USER_CHANGE_EVENT, refresh);
            window.removeEventListener("storage", refresh);
        };
    }, []);
    void location;
    if (!user.phone) return "/login";
    if (isAdminPhone(user.phone)) return "/admin";
    return user.token ? "/profile" : "/login";
}
