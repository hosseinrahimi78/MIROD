// Checks what the admin sent. The frontend checks too, but the backend must NEVER trust the
// frontend (anyone can send a request without using the website), so every rule is here again.
import {
    ageOptions,
    colors,
    findCategory,
    findColorHex,
    genderOptions,
    hasLegacyGender,
    matchOption,
    materials,
    seasons,
    splitLegacyGenders,
    styles,
} from "./catalog.js";

const urlLike = /^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(\/\S*)?$/i; // same rule as the frontend

const FA = "۰۱۲۳۴۵۶۷۸۹";
const AR = "٠١٢٣٤٥٦٧٨٩";
const toEnglishDigits = (text) =>
    text.replace(/[۰-۹٠-٩]/g, (d) => String(FA.includes(d) ? FA.indexOf(d) : AR.indexOf(d)));

// the form sends lists/objects as JSON text; this turns them back (or returns the fallback)
function parseJson(text, fallback) {
    try {
        return JSON.parse(text);
    } catch {
        return fallback;
    }
}

const clean = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");

function validateTier(raw, title, errors) {
    const tier = typeof raw === "object" && raw !== null ? raw : {};
    const site = clean(tier.site, 200);
    const page = clean(tier.page, 2000);
    const price = toEnglishDigits(clean(String(tier.price ?? ""), 40)).replace(/\D/g, "");
    const tierErrors = {};

    if (site && !urlLike.test(site)) tierErrors.site = "آدرس سایت معتبر نیست؛ مثلاً mango.com";
    if (page && !urlLike.test(page)) tierErrors.page = "آدرس صفحه معتبر نیست.";
    if (price.length > 12) tierErrors.price = "قیمت بیش از حد بزرگ است.";
    if (Object.keys(tierErrors).length) errors[title] = tierErrors;

    // add https:// when the admin typed only "mango.com", so the link works later
    const withProtocol = (url) => (url && !/^https?:\/\//i.test(url) ? `https://${url}` : url);
    return {
        site: withProtocol(site) || null,
        page: withProtocol(page) || null,
        price: price ? Number(price) : null,
    };
}

// "کت بلیزر زنانه" -> { gender: خانوم }. Only used when the form has no gender field (old requests).
// پسرانه / دخترانه are written for kids and teenagers, so those get both age groups.
function guessWho(name) {
    if (/دخترانه/.test(name)) return { gender: "خانوم", ages: ["نوجوان", "کودک"] };
    if (/پسرانه/.test(name)) return { gender: "آقا", ages: ["نوجوان", "کودک"] };
    if (/زنانه/.test(name)) return { gender: "خانوم", ages: null };
    if (/مردانه/.test(name)) return { gender: "آقا", ages: null };
    return { gender: null, ages: null };
}

// a JSON list from the form -> a list without repeated words ([] when it is not a list)
const readList = (value) => (Array.isArray(value) ? [...new Set(value)] : []);

/*
  body: the text fields of the request (everything is a string, like a form sends it)
  Returns { errors, product }. When `errors` is not empty, nothing should be saved.
*/
export function validateProduct(body) {
    const errors = {};

    const name = clean(body.name, 100);
    if (name.length < 2) errors.name = "لطفاً نام آیتم را وارد کنید.";

    // category: must be one of the official sub-categories, because the Build page filters by them
    const typedCategory = clean(body.category, 200);
    const category = typedCategory ? findCategory(typedCategory) : null;
    if (!typedCategory) errors.category = "لطفاً دسته بندی کلی را وارد کنید.";
    else if (!category) errors.category = "این دسته‌بندی در لیست نیست؛ نام دقیق یکی از دسته‌بندی‌های جزئی را بنویسید (مثلاً «کت تک و بلیزر»).";

    const chosenSeasons = parseJson(body.seasons, []);
    const seasonList = Array.isArray(chosenSeasons) ? [...new Set(chosenSeasons)] : [];
    if (seasonList.length === 0) errors.seasons = "حداقل یک فصل را انتخاب کنید.";
    else if (!seasonList.every((season) => seasons.includes(season))) errors.seasons = "فصل انتخاب‌شده معتبر نیست.";

    // who it is for: `genders` = the gender checkboxes (["آقا"], ["خانوم"] or both = for everyone)
    // and `ages` = the age checkboxes (any of بزرگسال / نوجوان / کودک).
    // Old requests are still understood: the old list with پسر / دختر (the teenage look), no `ages` at all
    // (= adults), or no `genders` at all (the single `gender` field, or a guess from the name).
    const checkedGenders = parseJson(body.genders, null);
    const checkedAges = parseJson(body.ages, null);
    let gender;
    let ageList = checkedAges === null ? null : readList(checkedAges); // null = the form did not send it

    if (checkedGenders !== null) {
        let list = readList(checkedGenders);
        if (hasLegacyGender(list)) {
            const upgraded = splitLegacyGenders(list);
            list = upgraded.genders;
            ageList ??= upgraded.ages;
        }
        if (list.length === 0 || !list.every((item) => genderOptions.includes(item))) {
            errors.gender = "حداقل یکی از گزینه‌های جنسیت (آقا / خانوم) را انتخاب کنید.";
        }
        gender = list.length > 1 ? list : (list[0] ?? null); // one gender, or a list when several are ticked
    } else {
        const typedGender = clean(body.gender, 20);
        const guess = guessWho(name);
        gender = typedGender ? matchOption(typedGender, genderOptions) : guess.gender;
        ageList ??= guess.ages;
        if (typedGender && !gender) errors.gender = "جنسیت باید «آقا» یا «خانوم» باشد.";
    }

    ageList ??= ["بزرگسال"]; // the field is missing (old website): the product is for adults
    if (ageList.length === 0) errors.ages = "حداقل یک رده سنی (بزرگسال / نوجوان / کودک) را انتخاب کنید.";
    else if (!ageList.every((age) => ageOptions.includes(age))) errors.ages = "رده سنی انتخاب‌شده معتبر نیست.";

    // style and material: use the official text when it matches, otherwise keep what was typed
    const typedStyle = clean(body.style, 100);
    const typedMaterial = clean(body.material, 100);
    const typedColor = clean(body.color, 50);
    const colorHex = typedColor ? findColorHex(typedColor) : null;
    // a color of the list is saved with its official name (the website sends the hex code of the menu item)
    const colorName = colorHex ? colors.find((color) => color.hex === colorHex).label : typedColor;

    const economic = validateTier(parseJson(body.economic, {}), "economic", errors);
    const luxury = validateTier(parseJson(body.luxury, {}), "luxury", errors);

    return {
        errors,
        product: {
            name,
            mainCategory: category?.mainCategory,
            subCategory: category?.subCategory,
            gender: gender ?? null,
            ages: ageList,
            seasons: seasonList,
            style: matchOption(typedStyle, styles) ?? (typedStyle || null),
            material: matchOption(typedMaterial, materials) ?? (typedMaterial || null),
            colorName: colorName || null,
            colorHex,
            economic,
            luxury,
        },
    };
}
