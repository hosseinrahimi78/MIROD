// The brain of "create style":
//   1) pickOutfit      chooses matching products from the database (no AI, just rules)
//   2) makeStyle       asks the AI for the picture, then the AI describes the picture (see ai.js)
//                      (if the AI cannot describe it, the text is built from the product data instead)
import fs from "node:fs/promises";
import path from "node:path";
import { AiError, describePicture, makeOutfitImage } from "./ai.js";
import { matchOption } from "./catalog.js";
import { config } from "./config.js";
import { HttpError } from "./errors.js";
import { isAllowedImage } from "./upload.js";

// The values of the Trend page filters. Keep in sync with src/data/styleProducts.js
// (that file imports pictures, so the backend cannot import it like it does with buildFilters.js).
export const trendOptions = {
    categories: ["مردانه", "زنانه", "پسرانه", "دخترانه"],
    seasons: ["بهار", "تابستان", "پاییز", "زمستان"],
    occasions: ["روزمره", "رسمی", "مهمانی", "اسپرت"],
    fits: ["معمولی", "آزاد"],
};

// Trend wording -> product wording. پسرانه / دخترانه are the teenage looks.
const genderOfCategory = { مردانه: "آقا", زنانه: "خانوم", پسرانه: "پسر", دخترانه: "دختر" };
// Trend wording -> the word the AI code (src/fashion-ai) uses for the model
const aiGenderOfCategory = { مردانه: "male", زنانه: "female", پسرانه: "boy", دخترانه: "girl" };
const ageOfCategory = (category) => (category === "پسرانه" || category === "دخترانه" ? "نوجوان" : "بزرگسال");
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const shuffle = (list) => list.map((item) => [Math.random(), item]).sort((a, b) => a[0] - b[0]).map(([, item]) => item);

// ---------- 1) choosing the products ----------

// what an outfit needs: one top, one bottom, one pair of shoes (+ up to 2 accessories)
const slots = [
    { main: "لباس", required: true, count: 1 },
    { main: "شلوار", required: true, count: 1 },
    { main: "کفش", required: true, count: 1 },
    { main: "اکسسوری", required: false, count: 2 },
];

// does a product (gender: "آقا", "خانوم", a list, or null = unknown) fit this gender?
const fitsGender = (own, wanted) => own === null || (Array.isArray(own) ? own.includes(wanted) : own === wanted);

function tryOutfit(products, category, season) {
    const gender = genderOfCategory[category];
    // a product with no gender fits everyone
    const pool = products.filter((p) => fitsGender(p.gender, gender) && p.season.includes(season));

    const chosen = [];
    const missing = []; // the required kinds that have no product
    let style; // after the first piece, prefer pieces with the same style so the outfit looks coherent
    for (const slot of slots) {
        const candidates = pool.filter((p) => p.mainCategory === slot.main);
        if (candidates.length === 0) {
            if (slot.required) missing.push(slot.main);
            continue;
        }
        const sameStyle = candidates.filter((p) => p.style && p.style === style);
        const options = shuffle(sameStyle.length ? sameStyle : candidates);

        const usedTypes = new Set(); // two accessories must be different kinds (belt + watch, not 2 belts)
        for (const product of options) {
            if (usedTypes.has(product.subCategory)) continue;
            usedTypes.add(product.subCategory);
            chosen.push(product);
            style ??= product.style;
            if (usedTypes.size === slot.count) break;
        }
    }
    return missing.length ? { missing, category, season } : { items: chosen, category, season };
}

// hints = { category?, season?, occasion? }, anything missing is chosen automatically
export function pickOutfit(products, hints) {
    const categories = hints.category ? [hints.category] : trendOptions.categories;
    const seasons = hints.season ? [hints.season] : trendOptions.seasons;
    const combos = shuffle(categories.flatMap((category) => seasons.map((season) => [category, season])));

    let closest; // the combination that was nearest to working, to tell the admin what is missing
    for (const [category, season] of combos) {
        const outfit = tryOutfit(products, category, season);
        if (outfit.items) return outfit;
        if (!closest || outfit.missing.length < closest.missing.length) closest = outfit;
    }
    throw new HttpError(
        400,
        `برای ساخت استایل ${closest.category} در فصل ${closest.season} محصول کافی نیست؛ این دسته‌ها محصولی ندارند: ${closest.missing.join("، ")}. ` +
            "محصولات بیشتری اضافه کنید (در فرم، فصل و جنسیت محصول را درست انتخاب کنید) یا فصل و جنسیت دیگری را امتحان کنید."
    );
}

// ---------- 2) the picture and the text ----------

const text = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");

// the AI does not know the Trend page filters, so occasion and fit are taken from its tags when they match
const fromTags = (tags, options) => tags.map((tag) => matchOption(tag, options)).find(Boolean) ?? null;

// bigTitle -> name, smallTitle -> the short line, description -> the long text (shown on the outfit page)
function readAiText(content) {
    const tags = content.tags.map((tag) => text(tag.replace(/^#+/, ""), 30)).filter(Boolean).slice(0, 6);
    return {
        name: text(content.bigTitle, 120),
        summary: text(content.smallTitle, 200),
        description: text(content.description, 2500),
        tags,
        occasion: fromTags(tags, trendOptions.occasions),
        fit: fromTags(tags, trendOptions.fits),
    };
}

// a guess from the style of the products, used when nothing better is known
function occasionFromStyle(items) {
    const style = items.find((p) => p.style)?.style ?? "";
    if (/رسمی|کلاسیک/.test(style)) return "رسمی";
    if (/ورزشی|استریت/.test(style)) return "اسپرت";
    return "روزمره";
}

// no AI: build the text from what we know about the products
function textFromRules(outfit, occasion = occasionFromStyle(outfit.items)) {
    const genderWord = outfit.category;
    const styleWord = outfit.items.find((p) => p.style)?.style?.replace(/\s*\(.*\)/, "");
    const names = outfit.items.map((p) => p.name);
    return {
        name: `استایل ${styleWord ? styleWord + " " : ""}${genderWord}`,
        summary: `ست کامل ${genderWord} شامل ${names.join("، ")}`,
        description:
            `این استایل ${genderWord} برای فصل ${outfit.season} و مناسبت ${occasion ?? occasionFromStyle(outfit.items)} انتخاب شده است. ` +
            `قطعات این ست عبارت‌اند از: ${names.join("، ")}. ` +
            `همه‌ی قطعه‌ها از محصولات فروشگاه انتخاب شده‌اند و با هم ست می‌شوند.`,
        tags: [outfit.season, occasion, styleWord].filter(Boolean),
        occasion: null,
        fit: null,
    };
}

async function describe(outfit, occasion, picture, gender) {
    try {
        return { ...readAiText(await describePicture(picture, gender)), writtenBy: "ai" };
    } catch (err) {
        console.error("Describing the style failed, using the rules instead:", err.message);
        return { ...textFromRules(outfit, occasion), writtenBy: "rules" };
    }
}

// ---------- everything together ----------

const readPhoto = async (product) => {
    const fileName = path.basename(product.image);
    return { buffer: await fs.readFile(path.join(config.uploadsDir, fileName)), fileName };
};

/*
  Returns { picture, style } where `picture` is the generated image (a Buffer, not saved yet)
  and `style` holds the properties (name, texts, tags, category, age, season, occasion, fit, productIds, writtenBy).
*/
export async function makeStyle(products, hints) {
    const outfit = pickOutfit(products, hints);
    const gender = aiGenderOfCategory[outfit.category];

    const picture = await makeOutfitImage(await Promise.all(outfit.items.map(readPhoto)), gender);
    if (!isAllowedImage(picture.buffer)) throw new AiError("عکس ساخته‌شده معتبر نبود؛ دوباره تلاش کنید.");

    const written = await describe(outfit, hints.occasion, picture, gender);

    return {
        picture: picture.buffer,
        items: outfit.items,
        style: {
            name: written.name,
            summary: written.summary,
            description: written.description,
            tags: written.tags,
            category: outfit.category,
            age: ageOfCategory(outfit.category),
            season: outfit.season,
            occasion: hints.occasion ?? written.occasion ?? occasionFromStyle(outfit.items),
            fit: written.fit ?? "معمولی",
            productIds: outfit.items.map((p) => p.id),
            writtenBy: written.writtenBy,
        },
    };
}
