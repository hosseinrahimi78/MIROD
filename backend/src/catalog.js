// The allowed values (categories, seasons, styles, materials, colors).
// They come straight from the frontend file, so there is ONE list for both sides:
// if you add a category in src/data/buildFilters.js, the backend knows it too.
// (If you ever move the backend to its own repo, copy that file here and fix this import.)
import {
    ageOptions,
    detailGroups,
    genderOptions,
    materials,
    onePieceCategories,
    seasons,
    styles,
    colors,
} from "../../src/data/buildFilters.js";

export { ageOptions, genderOptions, materials, onePieceCategories, seasons, styles, colors };

/*
  Who a product is for = a gender (آقا / خانوم) + an age group (بزرگسال / نوجوان / کودک), both can have several ticks.
  The first version of the website had ONE list: آقا / خانوم / پسر / دختر, where پسر / دختر meant the teenage look.
  This turns an old list into the new two lists (used for old rows of the database and for old requests).
*/
const legacyGenders = { آقا: ["آقا", "بزرگسال"], خانوم: ["خانوم", "بزرگسال"], پسر: ["آقا", "نوجوان"], دختر: ["خانوم", "نوجوان"] };

export const hasLegacyGender = (list) => list.some((item) => item === "پسر" || item === "دختر");

export function splitLegacyGenders(list) {
    const genders = new Set();
    const ages = new Set();
    for (const item of list) {
        const [gender, age] = legacyGenders[item] ?? [];
        if (gender) genders.add(gender);
        if (age) ages.add(age);
    }
    return { genders: [...genders], ages: [...ages] };
}

// [{ mainCategory: "لباس", options: ["تی‌شرت و پولوشرت ...", ...] }, ...]
export const categoryGroups = detailGroups
    .filter((group) => group.field === "subCategory")
    .map((group) => ({ mainCategory: group.title, options: group.options }));

// ---------- text matching (people type Persian in many ways) ----------

// "ي" -> "ی", "ك" -> "ک", removes spaces, half-spaces (‌), and the kasre/fathe marks
const normalize = (text = "") =>
    String(text)
        .replace(/ي/g, "ی")
        .replace(/ك/g, "ک")
        .replace(/[\u064B-\u0652\u200c\u200f\s]/g, "")
        .toLowerCase();

// "کت تک و بلیزر (رسمی و اسپرت)" -> "کت تک و بلیزر"
const withoutBrackets = (text) => text.replace(/\(.*?\)/g, "").replace(/:.*$/, "");

/*
  Finds the official option that the admin meant. Returns the official text or null.
  1) the same text (or the same text without the part in brackets)
  2) the typed text is inside exactly ONE option (typing "بلیزر" is enough)
*/
export function matchOption(typed, options) {
    const wanted = normalize(typed);
    if (wanted.length < 2) return null;

    const exact = options.find(
        (option) => normalize(option) === wanted || normalize(withoutBrackets(option)) === wanted
    );
    if (exact) return exact;

    const partial = options.filter((option) => normalize(option).includes(wanted));
    return partial.length === 1 ? partial[0] : null;
}

// The official category text -> { mainCategory, subCategory } (or null)
export function findCategory(typed) {
    for (const group of categoryGroups) {
        const subCategory = matchOption(typed, group.options);
        if (subCategory) return { mainCategory: group.mainCategory, subCategory };
    }
    // typed text could match two groups ("کت" is inside lots of things): refuse to guess
    return null;
}

// other names for the colors of the filter list
const colorAliases = {
    کرمی: "کرم",
    بژ: "کرم",
    قهوهای: "قهوه‌ای",
    فیروزهای: "فیروزه‌ای",
    طوسی: "خاکستری",
    سورمهای: "سرمه‌ای",
};

// "مشکی" or "#000000" -> "#000000". A color that is not in the list -> null (kept only as text)
export function findColorHex(typed) {
    const text = String(typed ?? "").trim();
    const byHex = colors.find((color) => color.hex.toLowerCase() === text.toLowerCase());
    if (byHex) return byHex.hex;

    const wanted = normalize(text);
    const label = Object.entries(colorAliases).find(([alias]) => normalize(alias) === wanted)?.[1];
    const byLabel = colors.find((color) => normalize(color.label) === normalize(label ?? text));
    return byLabel ? byLabel.hex : null;
}
