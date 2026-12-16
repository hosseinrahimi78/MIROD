// The brain of "create style":
//   1) pickOutfit      chooses matching products from the database (no AI, just rules)
//   2) makeStyle       asks the AI for the picture, then the AI describes the picture (see ai.js)
//                      (if the AI cannot describe it, the text is built from the product data instead)
import fs from "node:fs/promises";
import path from "node:path";
import { AiError, describePicture, makeOutfitImage } from "./ai.js";
import { ageOptions, matchOption, onePieceCategories } from "./catalog.js";
import { config } from "./config.js";
import { HttpError } from "./errors.js";
import { isAllowedImage } from "./upload.js";

// The values of the Trend page filters. Keep in sync with src/data/styleProducts.js
// (that file imports pictures, so the backend cannot import it like it does with buildFilters.js).
// The gender is only مردانه / زنانه; the age group is its own choice (for a child or a teenager,
// مردانه means a boy and زنانه means a girl).
export const trendOptions = {
    categories: ["مردانه", "زنانه"],
    ages: ageOptions, // بزرگسال / نوجوان / کودک (the same list as the website)
    seasons: ["بهار", "تابستان", "پاییز", "زمستان"],
    occasions: ["روزمره", "رسمی", "مهمانی", "اسپرت"],
    fits: ["معمولی", "آزاد"],
};

// Trend wording -> product wording
const genderOfCategory = { مردانه: "آقا", زنانه: "خانوم" };
// Trend wording -> the words the AI code (src/fashion-ai) uses for the model
const aiGenderOfCategory = { مردانه: "male", زنانه: "female" };
const aiAgeOfAge = { بزرگسال: "adult", نوجوان: "teen", کودک: "child" };
// for texts: a boy / girl for a child or a teenager, a man / woman for an adult
const audienceWord = (category, age) => (age === "بزرگسال" ? category : category === "مردانه" ? "پسرانه" : "دخترانه");
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const shuffle = (list) => list.map((item) => [Math.random(), item]).sort((a, b) => a[0] - b[0]).map(([, item]) => item);

// ---------- 1) choosing the products ----------

/*
  What an outfit needs:
    - the BODY: either one top + one bottom, OR one one-piece garment (a dress, a jumpsuit, a full suit, a tracksuit set:
      see onePieceCategories in src/data/buildFilters.js). A one-piece covers both, so no top or pants is added to it.
    - one pair of shoes
    - up to 2 accessories (optional, two different kinds, e.g. a bag + a headband)
*/
const isOnePiece = (product) => onePieceCategories.includes(product.subCategory);

// does a product (gender: "آقا", "خانوم", a list, or null = unknown) fit this gender?
const fitsGender = (own, wanted) => own === null || (Array.isArray(own) ? own.includes(wanted) : own === wanted);

// the age groups of a product are always a list (see products.js). A product for adults is never used for a child.
const fitsAge = (own, wanted) => own.includes(wanted);

function tryOutfit(products, category, age, season) {
    const gender = genderOfCategory[category];
    // a product with no gender fits everyone
    const pool = products.filter((p) => fitsGender(p.gender, gender) && fitsAge(p.age, age) && p.season.includes(season));
    const ofKind = (main) => pool.filter((p) => p.mainCategory === main);

    const chosen = [];
    let style; // after the first piece, prefer pieces with the same style so the outfit looks coherent

    // picks `count` products of different kinds (two accessories must differ: belt + watch, not 2 belts)
    const take = (candidates, count) => {
        const sameStyle = candidates.filter((p) => p.style && p.style === style);
        const usedTypes = new Set();
        for (const product of shuffle(sameStyle.length ? sameStyle : candidates)) {
            if (usedTypes.has(product.subCategory)) continue;
            usedTypes.add(product.subCategory);
            chosen.push(product);
            style ??= product.style;
            if (usedTypes.size === count) break;
        }
    };

    const missing = []; // the required kinds that have no product

    // 1) the body: a one-piece garment, or a top + a bottom
    const tops = ofKind("لباس");
    const bottoms = ofKind("شلوار");
    const onePieces = tops.filter(isOnePiece);
    const separateTops = tops.filter((p) => !isOnePiece(p));
    const twoPieceWorks = separateTops.length > 0 && bottoms.length > 0;
    // when both ways are possible, one of them is chosen randomly
    const useOnePiece = onePieces.length > 0 && (!twoPieceWorks || Math.random() < 0.5);

    if (useOnePiece) {
        take(onePieces, 1);
    } else if (twoPieceWorks) {
        take(separateTops, 1);
        take(bottoms, 1);
    } else {
        if (tops.length === 0) missing.push("لباس");
        if (bottoms.length === 0) missing.push("شلوار");
        if (missing.length === 0) missing.push("لباس");
    }

    // 2) shoes (required)
    const shoes = ofKind("کفش");
    if (shoes.length === 0) missing.push("کفش");
    else take(shoes, 1);

    // 3) accessories (optional)
    const accessories = ofKind("اکسسوری");
    if (accessories.length > 0) take(accessories, 2);

    return missing.length ? { missing, category, age, season } : { items: chosen, category, age, season };
}

// hints = { category?, age?, season?, occasion? }, anything missing is chosen automatically
export function pickOutfit(products, hints) {
    if (products.length === 0) {
        throw new HttpError(422, "هنوز هیچ محصولی در پایگاه داده نیست؛ اول چند محصول اضافه کنید.", "NO_PRODUCTS");
    }
    // a clear message when the chosen age group has no product at all (the most common mistake for kids)
    if (hints.age && !products.some((p) => fitsAge(p.age, hints.age))) {
        throw new HttpError(
            422,
            `برای رده سنی «${hints.age}» هیچ محصولی در پایگاه داده نیست؛ در فرم افزودن محصول، «${hints.age}» را برای محصولات مناسب تیک بزنید یا رده سنی را روی «خودکار» بگذارید.`,
            "NO_PRODUCTS_FOR_AGE"
        );
    }

    const categories = hints.category ? [hints.category] : trendOptions.categories;
    const ages = hints.age ? [hints.age] : trendOptions.ages;
    const seasons = hints.season ? [hints.season] : trendOptions.seasons;
    const combos = shuffle(
        categories.flatMap((category) => ages.flatMap((age) => seasons.map((season) => [category, age, season])))
    );

    let closest; // the combination that was nearest to working, to tell the admin what is missing
    for (const [category, age, season] of combos) {
        const outfit = tryOutfit(products, category, age, season);
        if (outfit.items) return outfit;
        if (!closest || outfit.missing.length < closest.missing.length) closest = outfit;
    }
    throw new HttpError(
        422,
        `برای ساخت استایل ${closest.category} (${closest.age}) در فصل ${closest.season} محصول کافی نیست؛ این دسته‌ها محصولی ندارند: ${closest.missing.join("، ")}. ` +
            "محصولات بیشتری اضافه کنید (در فرم، جنسیت، رده سنی و فصل محصول را درست انتخاب کنید) یا مقدارهای دیگری را امتحان کنید." +
            // the most common reason: a dress put in the wrong group
            (closest.missing.some((kind) => kind === "لباس" || kind === "شلوار")
                ? " اگر لباس یک‌تکه (پیراهن مجلسی، سارافون، سرهمی، ست ورزشی، کت و شلوار) اضافه کرده‌اید، دسته‌ی آن را از گروه «لباس» انتخاب کنید (مثلاً «لباس مجلسی، سارافون و پیراهن بلند»)؛ این‌ها هم جای لباس و هم جای شلوار را پر می‌کنند. «دامن» یک شلوار حساب می‌شود و یک لباس بالاتنه هم می‌خواهد."
                : ""),
        "NOT_ENOUGH_PRODUCTS"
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
    const genderWord = audienceWord(outfit.category, outfit.age);
    const ageNote = outfit.age === "بزرگسال" ? "" : ` (رده سنی ${outfit.age})`;
    const styleWord = outfit.items.find((p) => p.style)?.style?.replace(/\s*\(.*\)/, "");
    const names = outfit.items.map((p) => p.name);
    return {
        name: `استایل ${styleWord ? styleWord + " " : ""}${genderWord}`,
        summary: `ست کامل ${genderWord} شامل ${names.join("، ")}`,
        description:
            `این استایل ${genderWord}${ageNote} برای فصل ${outfit.season} و مناسبت ${occasion ?? occasionFromStyle(outfit.items)} انتخاب شده است. ` +
            `قطعات این ست عبارت‌اند از: ${names.join("، ")}. ` +
            `همه‌ی قطعه‌ها از محصولات فروشگاه انتخاب شده‌اند و با هم ست می‌شوند.`,
        tags: [outfit.season, occasion, styleWord].filter(Boolean),
        occasion: null,
        fit: null,
    };
}

async function describe(outfit, occasion, picture, audience) {
    try {
        return { ...readAiText(await describePicture(picture, audience)), writtenBy: "ai" };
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
    // who the model in the picture is: a man / woman, a teenage boy / girl or a young boy / girl (see fashion-ai/prompts)
    const audience = { gender: aiGenderOfCategory[outfit.category], age: aiAgeOfAge[outfit.age] };

    const picture = await makeOutfitImage(await Promise.all(outfit.items.map(readPhoto)), audience);
    if (!isAllowedImage(picture.buffer)) throw new AiError("عکس ساخته‌شده معتبر نبود؛ دوباره تلاش کنید.", "AI_NO_IMAGE");

    const written = await describe(outfit, hints.occasion, picture, audience);

    return {
        picture: picture.buffer,
        items: outfit.items,
        style: {
            name: written.name,
            summary: written.summary,
            description: written.description,
            tags: written.tags,
            category: outfit.category,
            age: outfit.age,
            season: outfit.season,
            occasion: hints.occasion ?? written.occasion ?? occasionFromStyle(outfit.items),
            fit: written.fit ?? "معمولی",
            productIds: outfit.items.map((p) => p.id),
            writtenBy: written.writtenBy,
        },
    };
}
