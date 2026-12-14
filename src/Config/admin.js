// The phone number that opens the admin panel.
// IMPORTANT: this check only decides where the user is sent. Anyone can read it in the browser,
// so the real protection must be done by the backend (it must check the admin on every request).
export const ADMIN_PHONE = "09170656278";

export const isAdminPhone = (phone) => phone === ADMIN_PHONE;
