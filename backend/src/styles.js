// Everything that talks to the "styles" table.
import { db } from "./db.js";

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
