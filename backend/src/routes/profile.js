import { Router } from "express";
import { HttpError } from "../errors.js";
import { requireUser } from "../middleware/requireUser.js";
import { saveProfile, toPublicUser } from "../users.js";
import { config } from "../config.js";
import path from "node:path";
import { deletePhoto, deletePrivatePhoto, isAllowedImage, receiveProfilePhotos, savePhoto, savePrivatePhoto } from "../upload.js";

export const profileRouter = Router();
profileRouter.use(requireUser);

const validateBody = (raw) => {
    let body;
    try { body = typeof raw === "string" ? JSON.parse(raw) : raw; }
    catch { throw new HttpError(400, "اطلاعات اندازه‌ها معتبر نیست.", "INVALID_BODY_DATA"); }
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new HttpError(400, "اطلاعات اندازه‌ها معتبر نیست.", "INVALID_BODY_DATA");
    const allowed = ["height", "weight", "age", "gender", "shirtSize", "pantsSize", "pantsLength", "chest", "waist", "hip"];
    const clean = {};
    for (const key of allowed) clean[key] = body[key] ?? "";
    if (clean.gender && !["male", "female"].includes(clean.gender)) throw new HttpError(400, "جنسیت انتخاب‌شده معتبر نیست.", "INVALID_GENDER");
    const ranges = { height: [100, 250, "قد"], weight: [30, 250, "وزن"], age: [1, 99, "سن"], pantsSize: [20, 60, "سایز شلوار"], chest: [50, 200, "دور سینه"], waist: [40, 200, "دور کمر"], hip: [50, 200, "دور باسن"] };
    for (const [key, [min, max, label]] of Object.entries(ranges)) {
        const value = clean[key];
        if (value === "" || value === null) { clean[key] = ""; continue; }
        const n = Number(value);
        if (!Number.isInteger(n) || n < min || n > max) throw new HttpError(400, `${label} باید عدد صحیحی بین ${min} و ${max} باشد.`, "INVALID_MEASUREMENT");
        clean[key] = String(n);
    }
    if (clean.shirtSize && !["S", "M", "L", "XL", "XXL"].includes(clean.shirtSize)) {
        throw new HttpError(400, "سایز لباس انتخاب‌شده معتبر نیست.", "INVALID_MEASUREMENT");
    }
    if (clean.pantsLength && !["کوتاه", "متوسط", "بلند"].includes(clean.pantsLength)) {
        throw new HttpError(400, "قد شلوار انتخاب‌شده معتبر نیست.", "INVALID_MEASUREMENT");
    }
    return clean;
};

profileRouter.get("/", (req, res) => {
    // The full-body photo is represented as a boolean; its bytes are served by the protected endpoint below.
    res.json(req.user);
});

profileRouter.get("/smart-photo", (req, res) => {
    const fileName = req.userRecord.smart_photo;
    if (!fileName) throw new HttpError(404, "تصویر هوشمند پرو ثبت نشده است.", "SMART_PHOTO_NOT_FOUND");
    const extension = path.extname(fileName).toLowerCase();
    res.set("Cache-Control", "private, no-store");
    res.type(extension === ".png" ? "png" : extension === ".webp" ? "webp" : "jpeg");
    res.sendFile(path.join(config.privateUploadsDir, path.basename(fileName)));
});

profileRouter.patch("/", receiveProfilePhotos, async (req, res) => {
    const name = String(req.body?.name || "").trim();
    if (!/^[\p{L}\s\u200c]{3,40}$/u.test(name)) throw new HttpError(400, "نام و نام‌خانوادگی معتبر نیست.", "INVALID_NAME");
    const body = validateBody(req.body?.body || "{}");
    const avatarFile = req.files?.avatar?.[0];
    const smartPhotoFile = req.files?.smartPhoto?.[0];
    for (const file of [avatarFile, smartPhotoFile]) {
        if (file && !isAllowedImage(file.buffer)) throw new HttpError(400, "فرمت عکس باید JPG، PNG یا WEBP باشد.", "INVALID_IMAGE");
    }

    const old = req.userRecord;
    let newAvatar;
    let newSmartPhoto;
    try {
        if (avatarFile) newAvatar = await savePhoto(avatarFile.buffer);
        if (smartPhotoFile) newSmartPhoto = await savePrivatePhoto(smartPhotoFile.buffer);
        const avatar = newAvatar ?? (req.body.removeAvatar === "true" ? null : old.avatar);
        const smartPhoto = newSmartPhoto ?? (req.body.removeSmartPhoto === "true" ? null : old.smart_photo);
        const updated = saveProfile(req.userId, { name, avatar, smartPhoto, body });
        if (!updated) throw new HttpError(404, "حساب کاربری پیدا نشد.", "USER_NOT_FOUND");
        // The database now points to the new images; old files can be removed best-effort.
        try {
            if ((newAvatar || req.body.removeAvatar === "true") && old.avatar) await deletePhoto(old.avatar.split("/").pop());
            if ((newSmartPhoto || req.body.removeSmartPhoto === "true") && old.smart_photo) await deletePrivatePhoto(old.smart_photo);
        } catch { /* a stale image file is safer than rolling back a successful profile save */ }
        res.json(toPublicUser(updated));
    } catch (error) {
        if (newAvatar) await deletePhoto(newAvatar);
        if (newSmartPhoto) await deletePrivatePhoto(newSmartPhoto);
        throw error;
    }
});
