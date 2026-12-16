// Everything that talks to the "products" table lives here (save one, read all).
import { db } from "./db.js";
import { seasons as allSeasons } from "./catalog.js";
import { likePattern } from "./pagination.js";

const insertStatement = db.prepare(`
    INSERT INTO products (
        name, main_category, sub_category, gender, ages, seasons, style, material, color_name, color_hex, image,
        economic_site, economic_page, economic_price, luxury_site, luxury_page, luxury_price
    ) VALUES (
        @name, @mainCategory, @subCategory, @gender, @ages, @seasons, @style, @material, @colorName, @colorHex, @image,
        @economicSite, @economicPage, @economicPrice, @luxurySite, @luxuryPage, @luxuryPrice
    )
`);
const selectAll = db.prepare("SELECT * FROM products ORDER BY id DESC"); // newest first
const selectOne = db.prepare("SELECT * FROM products WHERE id = ?");
const deleteStatement = db.prepare("DELETE FROM products WHERE id = ?");
const countByImage = db.prepare("SELECT COUNT(*) AS n FROM products WHERE image = ?");

// who the product is for: "آقا", "خانوم", a list of both, or null (unknown = fits everyone)
function readGender(value) {
    if (value === "هر دو") return ["آقا", "خانوم"]; // rows saved by an older version
    if (value?.startsWith("[")) return JSON.parse(value);
    return value;
}

// the age groups of the product: always a list (a row without ages counts as an adult product)
function readAges(value) {
    const list = value ? JSON.parse(value) : [];
    return list.length ? list : ["بزرگسال"];
}

// "#بهار #پاییز ..." the small grey line under the product name on the Build page
function makeSubtitle(row, seasonList, ageList) {
    const words = { آقا: "مردانه", خانوم: "زنانه" };
    const genders = [readGender(row.gender)].flat().filter(Boolean);
    const isUnisex = genders.length === 2 && genders.includes("آقا") && genders.includes("خانوم");
    const genderWords = isUnisex ? ["یونیسکس"] : genders.map((gender) => words[gender]);
    // the age is only written when the product is not (only) for adults
    const ageWords = ageList.length === 1 && ageList[0] === "بزرگسال" ? [] : ageList;
    const seasonWords = seasonList.includes("چهارفصل") ? ["چهارفصل"] : seasonList;
    const styleWord = row.style?.split(/[\s(]/)[0]; // first word of the style, e.g. "کلاسیک"
    return [...genderWords, ...ageWords, ...seasonWords, styleWord]
        .filter(Boolean)
        .map((tag) => `#${tag}`)
        .join(" ");
}

// database row -> the same shape as the products in src/data/buildItems.js
function toApi(row) {
    const seasonList = JSON.parse(row.seasons);
    const ageList = readAges(row.ages);
    return {
        id: row.id,
        name: row.name,
        subtitle: makeSubtitle(row, seasonList, ageList),
        image: `/uploads/${row.image}`,
        thumb: `/thumbs/${row.image}`, // a small copy for the lists (see thumbs.js)
        mainCategory: row.main_category,
        subCategory: row.sub_category,
        // several ticked: a list, so the gender filter of the Build page finds it under each of them
        gender: readGender(row.gender),
        // the age groups (a list): the age filter of the Build page and "create style" use it
        age: ageList,
        // "all seasons" must match every season filter (same rule as the dummy data)
        season: seasonList.includes("چهارفصل") ? allSeasons : seasonList,
        style: row.style,
        material: row.material,
        color: row.color_hex, // a hex from the filter list, or null
        colorName: row.color_name, // what the admin typed
        prices: {
            economic: { site: row.economic_site, page: row.economic_page, price: row.economic_price },
            luxury: { site: row.luxury_site, page: row.luxury_page, price: row.luxury_price },
        },
        createdAt: row.created_at,
    };
}

export function createProduct(product, imageFileName) {
    const result = insertStatement.run({
        name: product.name,
        mainCategory: product.mainCategory,
        subCategory: product.subCategory,
        gender: Array.isArray(product.gender) ? JSON.stringify(product.gender) : product.gender,
        ages: JSON.stringify(product.ages),
        seasons: JSON.stringify(product.seasons),
        style: product.style,
        material: product.material,
        colorName: product.colorName,
        colorHex: product.colorHex,
        image: imageFileName,
        economicSite: product.economic.site,
        economicPage: product.economic.page,
        economicPrice: product.economic.price,
        luxurySite: product.luxury.site,
        luxuryPage: product.luxury.page,
        luxuryPrice: product.luxury.price,
    });
    return toApi(selectOne.get(result.lastInsertRowid));
}

export const listProducts = () => selectAll.all().map(toApi);

/*
  One page of the list for the admin panel (a long list is never loaded at once).
    limit  how many products
    before only the products older than this id (null = start from the newest). An id is used instead of
           "page 2" so a page does not shift when a product is added or deleted while the admin scrolls
    q      a text to find in the name, category, style, material, color or the shops ("" = everything)
  Returns { total, items, hasMore }; total counts everything that matches q.
*/
const searchColumns = ["name", "sub_category", "main_category", "style", "material", "color_name", "economic_site", "luxury_site"];
export function listProductsPage({ limit, before, q }) {
    const where = [];
    const params = {};
    if (q) {
        where.push(`(${searchColumns.map((column) => `${column} LIKE @q ESCAPE '\\'`).join(" OR ")})`);
        params.q = likePattern(q);
    }
    const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const total = db.prepare(`SELECT COUNT(*) AS n FROM products ${whereSql}`).get(params).n;

    const pageWhere = [...where, ...(before ? ["id < @before"] : [])];
    const rows = db
        .prepare(`SELECT * FROM products ${pageWhere.length ? `WHERE ${pageWhere.join(" AND ")}` : ""} ORDER BY id DESC LIMIT @limit`)
        .all({ ...params, ...(before ? { before } : {}), limit: limit + 1 }); // one more than asked, to know if there is a next page
    return { total, items: rows.slice(0, limit).map(toApi), hasMore: rows.length > limit };
}

// the products with these ids, in the same order (an id that does not exist is skipped)
export function getProductsByIds(ids) {
    if (ids.length === 0) return [];
    const rows = db.prepare(`SELECT * FROM products WHERE id IN (${ids.map(() => "?").join(",")})`).all(...ids);
    return ids.map((id) => rows.find((row) => row.id === id)).filter(Boolean).map(toApi);
}

/*
  Deletes one product. Returns { imageFile } to delete from the uploads folder
  (null when another product still uses the same photo), or null when the id does not exist.
*/
export function deleteProduct(id) {
    const row = selectOne.get(id);
    if (!row) return null;
    deleteStatement.run(id);
    return { imageFile: countByImage.get(row.image).n === 0 ? row.image : null };
}
