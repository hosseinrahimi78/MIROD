import { Router } from "express";
import { HttpError } from "../errors.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { getProductsByIds, listProducts } from "../products.js";
import { readPageQuery } from "../pagination.js";
import { makeStyle, trendOptions } from "../styleBuilder.js";
import { createStyle, deleteStyle, getStyle, listStyles, listStylesPage, publishStyle } from "../styles.js";
import { deletePhoto, savePhoto } from "../upload.js";

export const stylesRouter = Router();

const readId = (req) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) throw new HttpError(400, "شناسه معتبر نیست.", "INVALID_ID");
    return id;
};

// GET /api/styles -> the styles that are on the Trend page
stylesRouter.get("/", (req, res) => {
    res.json(listStyles("published"));
});

// GET /api/styles/drafts -> styles that were generated but not kept yet (admin)
stylesRouter.get("/drafts", requireAdmin, (req, res) => {
    res.json(listStyles("draft"));
});

// GET /api/styles/:id -> one style of the Trend page with the products it is made of (the outfit page)
// GET /api/styles/page?limit=30&before=<id>&q=<text> -> one page of the published styles for the admin panel
// answer: { total, items, hasMore }. (This address must stay above "/:id".)
stylesRouter.get("/page", (req, res) => {
    res.json(listStylesPage(readPageQuery(req.query)));
});

stylesRouter.get("/:id", (req, res) => {
    const style = getStyle(readId(req));
    if (!style || style.status !== "published") throw new HttpError(404, "این استایل پیدا نشد.", "STYLE_NOT_FOUND");

    const items = getProductsByIds(style.productIds).map((product) => ({
        id: product.id,
        name: product.name,
        image: product.image,
        subCategory: product.subCategory,
        prices: product.prices,
    }));
    res.json({ ...style, items });
});

// every hint is optional, but if it is there it must be one of the Trend page values
const hintLabels = { category: "جنسیت", age: "رده سنی", season: "فصل", occasion: "مناسبت" };

function readHints(body = {}) {
    const lists = {
        category: trendOptions.categories,
        age: trendOptions.ages,
        season: trendOptions.seasons,
        occasion: trendOptions.occasions,
    };
    const hints = {};
    for (const [field, allowed] of Object.entries(lists)) {
        const value = body[field];
        if (value === undefined || value === null || value === "") continue;
        if (!allowed.includes(value)) {
            const old = field === "category" && (value === "پسرانه" || value === "دخترانه");
            throw new HttpError(
                400,
                old
                    ? `جنسیت «${value}» دیگر وجود ندارد؛ جنسیت فقط مردانه یا زنانه است و رده سنی جدا انتخاب می‌شود (وب‌سایت را به‌روز کنید).`
                    : `مقدار «${value}» برای ${hintLabels[field]} معتبر نیست؛ مقدارهای مجاز: ${allowed.join("، ")}.`,
                "INVALID_HINT"
            );
        }
        hints[field] = value;
    }
    return hints;
}

// Only one style is made at a time: the AI costs money and takes a while,
// so a double click (or two admins) must not start two.
let generating = false;

// POST /api/styles/generate  { category?, age?, season?, occasion? }
// picks products -> AI makes the picture -> AI writes the properties -> saved as a DRAFT
stylesRouter.post("/generate", requireAdmin, async (req, res) => {
    const hints = readHints(req.body);
    if (generating) throw new HttpError(429, "یک استایل در حال ساخت است؛ چند لحظه صبر کنید.", "BUSY");

    generating = true;
    try {
        const products = listProducts();
        const { picture, items, style } = await makeStyle(products, hints);

        const fileName = await savePhoto(picture);
        try {
            const saved = createStyle(style, fileName);
            res.status(201).json({
                ...saved,
                items: items.map(({ id, name, image }) => ({ id, name, image })),
            });
        } catch (err) {
            await deletePhoto(fileName);
            throw err;
        }
    } finally {
        generating = false;
    }
});

// POST /api/styles/:id/keep -> the admin agrees: the style goes to the Trend page
stylesRouter.post("/:id/keep", requireAdmin, (req, res) => {
    const style = publishStyle(readId(req));
    if (!style) throw new HttpError(404, "پیش‌نویسی با این شناسه پیدا نشد (قبلاً ارسال یا حذف شده است).", "STYLE_NOT_FOUND");
    res.json(style);
});

// DELETE /api/styles/:id -> throw a style away (draft or published) together with its picture
stylesRouter.delete("/:id", requireAdmin, async (req, res) => {
    const imageFile = deleteStyle(readId(req));
    if (!imageFile) throw new HttpError(404, "استایلی با این شناسه پیدا نشد.", "STYLE_NOT_FOUND");
    await deletePhoto(imageFile);
    res.status(204).end();
});
