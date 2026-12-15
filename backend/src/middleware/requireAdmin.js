import crypto from "node:crypto";
import { config } from "../config.js";

/*
  Only the admin may add products.
  TEMPORARY protection: a secret password sent in the "x-admin-key" header.
  Without ADMIN_KEY in .env there is no protection at all (fine on your own computer only).
  The real solution is a login on the server (phone + code) that the website does not have yet.
*/
export function requireAdmin(req, res, next) {
    if (!config.adminKey) return next();

    const sent = Buffer.from(String(req.get("x-admin-key") ?? ""));
    const expected = Buffer.from(config.adminKey);
    const ok = sent.length === expected.length && crypto.timingSafeEqual(sent, expected);

    if (!ok) {
        return res.status(401).json({
            error: "اجازه‌ی دسترسی ندارید؛ مقدار VITE_ADMIN_KEY در فرانت باید با ADMIN_KEY بک‌اند یکی باشد.",
            code: "UNAUTHORIZED",
        });
    }
    next();
}
