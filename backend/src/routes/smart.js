import { Router } from "express";
import { HttpError } from "../errors.js";
import { requireUser } from "../middleware/requireUser.js";
import { listProducts } from "../products.js";
import { makeSmartSuggestions } from "../smartSuggest.js";
import { bufferToDataUrl } from "../fashion-ai/utils/image.utils.js";
import { receivePhoto } from "../upload.js";

export const smartRouter = Router();
const generatingUsers = new Set();

// POST /api/smart/suggestions — authenticated, temporary recommendations.
smartRouter.post("/suggestions", requireUser, receivePhoto, async (req, res) => {
    if (!req.file) throw new HttpError(400, "لطفاً ابتدا عکس یک آیتم از استایل را انتخاب کنید.", "PHOTO_REQUIRED");
    const body = (() => {
        try { return JSON.parse(req.userRecord.body || "{}"); }
        catch { return {}; }
    })();
    const age = Number(body.age);
    if (!body.gender || !Number.isInteger(age) || age < 1 || age > 99) {
        throw new HttpError(403, "برای پیشنهاد هوشمند، ابتدا سن و جنسیت خود را در پروفایل تکمیل و ذخیره کنید.", "PROFILE_INCOMPLETE");
    }
    if (generatingUsers.has(req.userId)) {
        throw new HttpError(429, "در حال ساخت پیشنهادهای شما هستیم؛ لطفاً تا پایان همین درخواست صبر کنید.", "SMART_SUGGEST_BUSY");
    }
    const mode = req.body?.mode === "best" ? "best" : req.body?.mode === "all" ? "all" : null;
    if (!mode) throw new HttpError(400, "نوع درخواست پیشنهاد معتبر نیست.", "INVALID_SUGGESTION_MODE");
    generatingUsers.add(req.userId);
    res.set("Cache-Control", "private, no-store");
    try {
        const result = await makeSmartSuggestions(
            { buffer: req.file.buffer, fileName: req.file.originalname, mimeType: req.file.mimetype },
            { gender: body.gender, age, measurements: body },
            listProducts(),
            mode
        );
        const styles = result.styles.map((style) => {
            const siteItems = style.shopItems.map((item) => ({
                id: item.id, name: item.name, image: item.image,
                mainCategory: item.mainCategory, subCategory: item.subCategory,
                prices: item.prices, economic: item.prices?.economic, luxury: item.prices?.luxury,
            }));
            return {
                id: style.id, name: style.name, summary: style.summary,
                description: style.description, tags: style.tags,
                category: style.category, age: style.age, season: style.season,
                occasion: style.occasion, fit: style.fit,
                image: bufferToDataUrl(style.image, "image/png"),
                userItem: style.userItem, items: [style.userItem, ...siteItems], shopItems: siteItems,
            };
        });
        res.json({ detectedItem: result.detectedItem, styles, mode });
    } finally {
        generatingUsers.delete(req.userId);
    }
});
