// Reading "?limit=30&before=120&q=text" of a list request, and turning the text into a safe SQL pattern.
import { HttpError } from "./errors.js";

const MAX_LIMIT = 100;

export function readPageQuery(query = {}) {
    const limit = query.limit === undefined ? 30 : Number(query.limit);
    if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
        throw new HttpError(400, `مقدار limit باید عددی بین ۱ تا ${MAX_LIMIT} باشد.`, "INVALID_REQUEST");
    }
    let before = null;
    if (query.before !== undefined && query.before !== "") {
        before = Number(query.before);
        if (!Number.isInteger(before) || before < 1) throw new HttpError(400, "مقدار before معتبر نیست.", "INVALID_REQUEST");
    }
    const q = typeof query.q === "string" ? normalizeText(query.q).slice(0, 80) : "";
    return { limit, before, q };
}

// The Arabic keyboard writes ي and ك, the Persian one ی and ک: they are the same letters for a search.
const normalizeText = (text) => text.replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/\u200c/g, " ").trim();

// "50%" must find the text 50%, not "everything": % _ and \ are escaped (the SQL says ESCAPE '\')
export const likePattern = (text) => `%${text.replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
