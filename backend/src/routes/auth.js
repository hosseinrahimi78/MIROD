import { Router } from "express";
import { HttpError } from "../errors.js";
import { config } from "../config.js";
import { createSession, createUser, findUserByPhone, revokeSession, toPublicUser } from "../users.js";
import { deletePhoto, isAllowedImage, receivePhoto, savePhoto } from "../upload.js";
import { requireUser } from "../middleware/requireUser.js";

export const authRouter = Router();
const validPhone = (phone) => /^09\d{9}$/.test(phone);
const validName = (name) => typeof name === "string" && /^[\p{L}\s\u200c]{3,40}$/u.test(name.trim());
const sessionResponse = (row) => {
    const token = createSession(row.id);
    return { token, user: toPublicUser(row) };
};

// Check registration before the mock OTP screen. The admin phone remains a separate fixed account.
authRouter.get("/check-phone", (req, res) => {
    const phone = String(req.query.phone || "");
    if (!validPhone(phone)) throw new HttpError(400, "شماره موبایل معتبر نیست.", "INVALID_PHONE");
    if (phone === config.adminPhone) return res.json({ registered: true });
    res.json({ registered: Boolean(findUserByPhone(phone)) });
});

// The current project has a mock OTP step (any complete 5 digits are accepted in the UI).
// This endpoint only checks that the account already exists, then issues an application session.
authRouter.post("/login", (req, res) => {
    const phone = String(req.body?.phone || "");
    if (!validPhone(phone)) throw new HttpError(400, "شماره موبایل معتبر نیست.", "INVALID_PHONE");
    if (phone === config.adminPhone) throw new HttpError(400, "برای ورود مدیر از مسیر مخصوص مدیر استفاده کنید.", "ADMIN_ACCOUNT");
    const user = findUserByPhone(phone);
    if (!user) throw new HttpError(404, "این شماره هنوز ثبت‌نام نکرده است. ابتدا حساب کاربری بسازید.", "ACCOUNT_NOT_FOUND");
    res.json(sessionResponse(user));
});

authRouter.post("/register", receivePhoto, async (req, res) => {
    const phone = String(req.body?.phone || "");
    const name = String(req.body?.name || "").trim();
    if (!validPhone(phone)) throw new HttpError(400, "شماره موبایل معتبر نیست.", "INVALID_PHONE");
    if (!validName(name)) throw new HttpError(400, "نام و نام‌خانوادگی معتبر نیست.", "INVALID_NAME");
    if (phone === config.adminPhone) throw new HttpError(409, "این شماره قبلاً ثبت‌نام کرده است؛ از بخش ورود استفاده کنید.", "PHONE_ALREADY_REGISTERED");
    if (findUserByPhone(phone)) throw new HttpError(409, "این شماره قبلاً ثبت‌نام کرده است؛ از بخش ورود استفاده کنید.", "PHONE_ALREADY_REGISTERED");
    if (req.file && !isAllowedImage(req.file.buffer)) throw new HttpError(400, "فرمت عکس پروفایل باید JPG، PNG یا WEBP باشد.", "INVALID_IMAGE");

    const avatar = req.file ? await savePhoto(req.file.buffer) : null;
    try {
        const user = createUser({ phone, name, avatar });
        res.status(201).json(sessionResponse(user));
    } catch (error) {
        if (avatar) await deletePhoto(avatar);
        if (String(error?.message).includes("UNIQUE constraint failed")) {
            throw new HttpError(409, "این شماره قبلاً ثبت‌نام کرده است؛ از بخش ورود استفاده کنید.", "PHONE_ALREADY_REGISTERED");
        }
        throw error;
    }
});

authRouter.post("/logout", requireUser, (req, res) => {
    // token hash is only used server-side; the raw token is never stored in the database.
    revokeSession(req.sessionTokenHash);
    res.status(204).end();
});
