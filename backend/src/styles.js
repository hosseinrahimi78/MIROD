// Everything that talks to the "styles" table.
import { db } from "./db.js";
import { likePattern } from "./pagination.js";

const insertStatement = db.prepare(`
    INSERT INTO styles (name, summary, description, tags, category, age, season, occasion, fit, image, product_ids, written_by)
    VALUES (@name, @summary, @description, @tags, @category, @age, @season, @occasion, @fit, @image, @productIds, @writtenBy)
`);
const selectOne = db.prepare("SELECT * FROM styles WHERE id = ?");
const selectByStatus = db.prepare("SELECT * FROM styles WHERE status = ? ORDER BY id DESC");
const publishStatement = db.prepare("UPDATE styles SET status = 'published' WHERE id = ? AND status = 'draft'");
const deleteStatement = db.prepare("DELETE FROM styles WHERE id = ?");

// database row -> the same shape as the styles in src/data/styleProducts.js
const toApi = (row) => ({
    id: row.id,
    status: row.status,
    name: row.name,
    // the grey line on the Trend cards (the age is written only when it is not an adult style)
    subtitle: [row.category, row.age !== "بزرگسال" && row.age, row.occasion].filter(Boolean).join(" | "),
    summary: row.summary,
    description: row.description,
    tags: JSON.parse(row.tags),
    category: row.category,
    age: row.age,
    season: row.season,
    occasion: row.occasion,
    fit: row.fit,
    image: `/uploads/${row.image}`,
    thumb: `/thumbs/${row.image}`, // a small copy for the lists (see thumbs.js)
    productIds: JSON.parse(row.product_ids),
    propertiesBy: row.written_by,
    createdAt: row.created_at,
});

export function createStyle(style, imageFileName) {
    const result = insertStatement.run({
        name: style.name,
        summary: style.summary,
        description: style.description,
        tags: JSON.stringify(style.tags),
        category: style.category,
        age: style.age,
        season: style.season,
        occasion: style.occasion,
        fit: style.fit,
        image: imageFileName,
        productIds: JSON.stringify(style.productIds),
        writtenBy: style.writtenBy,
    });
    return toApi(selectOne.get(result.lastInsertRowid));
}

export const getStyle = (id) => {
    const row = selectOne.get(id);
    return row ? toApi(row) : null;
};

export const listStyles = (status) => selectByStatus.all(status).map(toApi);

/*
  One page of the published styles for the admin panel (same idea as listProductsPage in products.js):
  limit, before (an id: only older styles), q (a text to find in the name, texts, gender, age, season, occasion, fit or tags).
  Returns { total, items, hasMore }.
*/
const searchColumns = ["name", "summary", "description", "category", "age", "season", "occasion", "fit", "tags"];
export function listStylesPage({ limit, before, q }) {
    const where = ["status = 'published'"];
    const params = {};
    if (q) {
        where.push(`(${searchColumns.map((column) => `${column} LIKE @q ESCAPE '\\'`).join(" OR ")})`);
        params.q = likePattern(q);
    }
    const total = db.prepare(`SELECT COUNT(*) AS n FROM styles WHERE ${where.join(" AND ")}`).get(params).n;

    const pageWhere = [...where, ...(before ? ["id < @before"] : [])];
    const rows = db
        .prepare(`SELECT * FROM styles WHERE ${pageWhere.join(" AND ")} ORDER BY id DESC LIMIT @limit`)
        .all({ ...params, ...(before ? { before } : {}), limit: limit + 1 });
    return { total, items: rows.slice(0, limit).map(toApi), hasMore: rows.length > limit };
}

// draft -> published. Returns the style, or null when there is no draft with this id.
export function publishStyle(id) {
    if (publishStatement.run(id).changes === 0) return null;
    return toApi(selectOne.get(id));
}

// returns the picture's file name (so the caller can delete the file) or null when the id does not exist
export function deleteStyle(id) {
    const row = selectOne.get(id);
    if (!row) return null;
    deleteStatement.run(id);
    return row.image;
}
