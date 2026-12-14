// Temporary stand-in for a real login session: remembers the user in the browser.
// When you have a backend, this is the part that gets replaced by the server's user data.
const KEY = "style-designer-user";

export function loadUser() {
    try {
        return JSON.parse(localStorage.getItem(KEY)) ?? {};
    } catch {
        return {};
    }
}

// Saves { phone, name, ... }. If a different phone logs in, the old user's data is dropped.
export function saveUser(user) {
    const clean = Object.fromEntries(Object.entries(user).filter(([, value]) => value !== undefined));
    const old = loadUser();
    const base = old.phone === clean.phone ? old : {};
    localStorage.setItem(KEY, JSON.stringify({ ...base, ...clean }));
}

export const clearUser = () => localStorage.removeItem(KEY);
