// The allowed values (categories, seasons, styles, materials, colors).
// They come straight from the frontend file, so there is ONE list for both sides:
// if you add a category in src/data/buildFilters.js, the backend knows it too.
// (If you ever move the backend to its own repo, copy that file here and fix this import.)
import {
    detailGroups,
    genderOptions,
    materials,
    seasons,
    styles,
    colors,
} from "../../src/data/buildFilters.js";

export { genderOptions, materials, seasons, styles, colors };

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
    آبی: "فیروزه‌ای",
    فیروزهای: "فیروزه‌ای",
};

// "مشکی" or "#000000" -> "#000000". Anything else (e.g. سرمه‌ای) -> null (kept only as text)
export function findColorHex(typed) {
    const text = String(typed ?? "").trim();
    const byHex = colors.find((color) => color.hex.toLowerCase() === text.toLowerCase());
    if (byHex) return byHex.hex;

    const wanted = normalize(text);
    const label = Object.entries(colorAliases).find(([alias]) => normalize(alias) === wanted)?.[1];
    const byLabel = colors.find((color) => normalize(color.label) === normalize(label ?? text));
    return byLabel ? byLabel.hex : null;
}
