import { useLocation } from "react-router";
import { isAdminPhone } from "../../Config/admin";
import { loadUser } from "./userStorage";

// Where the profile icon (and the login link) must lead:
//   not logged in -> /login      the admin -> /admin      any other user -> /profile
// The logged-in user is remembered by userStorage, so this stays true after a refresh or leaving the page.
export function useAccountPath() {
    useLocation(); // check again after every page change (the user may just have logged in or out)
    const { phone } = loadUser();
    if (!phone) return "/login";
    return isAdminPhone(phone) ? "/admin" : "/profile";
}
