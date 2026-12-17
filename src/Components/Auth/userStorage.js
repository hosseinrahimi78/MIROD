import { clearTransientStyles } from "../../data/transientStyles";
// The browser stores only the active session token and a small profile cache.
// The real account and profile data live in SQLite on the backend.
const KEY = "style-designer-user";
const CHANGE_EVENT = "style-designer-user-change";

export function loadUser() {
    try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; }
    catch { return {}; }
}

export function saveUser(user) {
    const clean = Object.fromEntries(Object.entries(user).filter(([, value]) => value !== undefined));
    const old = loadUser();
    if (old.phone && old.phone !== clean.phone) clearTransientStyles();
    const base = old.phone === clean.phone ? old : {};
    localStorage.setItem(KEY, JSON.stringify({ ...base, ...clean }));
    window.dispatchEvent(new Event(CHANGE_EVENT));
}

export const clearUser = () => {
    clearTransientStyles();
    localStorage.removeItem(KEY);
    window.dispatchEvent(new Event(CHANGE_EVENT));
};
export const USER_CHANGE_EVENT = CHANGE_EVENT;
