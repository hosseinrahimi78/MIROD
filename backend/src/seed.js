// Fills the database with the dummy products of the website, so you can test without adding products by hand.
//
//   npm run seed                      adds the dummy products (only when there are no products yet)
//   npm run seed -- --force           adds them even if there are products already
//   npm run seed -- --with-styles     also adds 2 sample styles to the Trend page (no AI needed)
//
// The photos are copied from backend/seed/images into backend/uploads.
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { colors } from "./catalog.js";
import { config } from "./config.js";
import { db } from "./db.js";
import { createProduct } from "./products.js";
import { createStyle, publishStyle } from "./styles.js";
import { subOptions } from "../../src/data/buildFilters.js";

const seedImages = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "seed", "images");
const { clothes, pants, shoes, accessories } = subOptions;

// the items of src/data/buildItems.js, plus extra ones so a style can be made for every season, for men, women, boys and girls.
// columns: name, photo, main category, sub category, gender, ages, seasons, style, material, color
// (ages: بزرگسال / نوجوان / کودک. The items for boys and girls are for teenagers AND children.)
const items = [
    ["کفش لوفر چرمی", "shoe.png", "کفش", shoes[1], "آقا", ["بزرگسال"], ["تابستان", "پاییز", "بهار"], "کلاسیک و رسمی", "چرم طبیعی", "#714923"],
    ["کمربند چرمی", "belt.png", "اکسسوری", accessories[2], "آقا", ["بزرگسال"], ["چهارفصل"], "کلاسیک و رسمی", "چرم طبیعی", "#714923"],
    ["پولوشرت", "item_polo_clean.png", "لباس", clothes[0], "آقا", ["بزرگسال"], ["تابستان", "بهار"], "کژوال (روزمره)", "نخ‌پنبه", "#00e5ff"],
    ["کت تک مردانه", "coat.png", "لباس", clothes[5], "آقا", ["بزرگسال"], ["بهار", "پاییز"], "اسمارت‌کژوال", "پشم و بافت", "#000000"],
    ["کت بلیزر", "coat-blue.png", "لباس", clothes[5], "آقا", ["بزرگسال"], ["بهار", "پاییز"], "کلاسیک و رسمی", "پشم و بافت", "#000000"],
    ["شلوار رسمی", "item_trousers_clean.png", "شلوار", pants[2], "آقا", ["بزرگسال"], ["چهارفصل"], "کلاسیک و رسمی", "پشم و بافت", "#000000"],
    ["شلوار جین", "item_trousers_clean.png", "شلوار", pants[0], "خانوم", ["بزرگسال"], ["بهار", "پاییز", "زمستان"], "کژوال (روزمره)", "جین (دنیم)", "#00e5ff"],
    ["پولوشرت زنانه", "item_polo_clean.png", "لباس", clothes[0], "خانوم", ["بزرگسال"], ["تابستان"], "اسمارت‌کژوال", "نخ‌پنبه", "#ffffff"],
    ["کت بلیزر زنانه", "coat-blue.png", "لباس", clothes[5], "خانوم", ["بزرگسال"], ["بهار", "پاییز"], "اولد مانی (Quiet Luxury)", "پشم و بافت", "#f3e0c7"],
    ["کفش راحتی", "shoe.png", "کفش", shoes[1], "خانوم", ["بزرگسال"], ["بهار", "تابستان"], "کژوال (روزمره)", "چرم طبیعی", "#714923"],
    ["کمربند ورزشی", "belt.png", "اکسسوری", accessories[2], "خانوم", ["بزرگسال"], ["چهارفصل"], "ورزشی", "چرم طبیعی", "#000000"],
    ["شلوار کتان", "item_trousers_clean.png", "شلوار", pants[1], "آقا", ["بزرگسال"], ["بهار", "تابستان"], "اسمارت‌کژوال", "کتان و لینن", "#f3e0c7"],
    // extra items: autumn / winter / women's summer
    ["پالتو مردانه", "coat.png", "لباس", clothes[10], "آقا", ["بزرگسال"], ["زمستان"], "کلاسیک و رسمی", "پشم و بافت", "#000000"],
    ["پالتو زنانه", "coat-blue.png", "لباس", clothes[10], "خانوم", ["بزرگسال"], ["زمستان"], "اولد مانی (Quiet Luxury)", "پشم و بافت", "#f3e0c7"],
    ["بوت چرمی مردانه", "shoe.png", "کفش", shoes[3], "آقا", ["بزرگسال"], ["پاییز", "زمستان"], "کژوال (روزمره)", "چرم طبیعی", "#714923"],
    ["بوت چرمی زنانه", "shoe.png", "کفش", shoes[3], "خانوم", ["بزرگسال"], ["پاییز", "زمستان"], "کژوال (روزمره)", "چرم طبیعی", "#714923"],
    ["دامن ساده", "item_trousers_clean.png", "شلوار", pants[5], "خانوم", ["بزرگسال"], ["بهار", "تابستان"], "کژوال (روزمره)", "نخ‌پنبه", "#000000"],
    ["هودی یونیسکس", "coat-blue.png", "لباس", clothes[4], ["آقا", "خانوم"], ["بزرگسال"], ["پاییز", "زمستان"], "استریت‌استایل", "نخ‌پنبه", "#000000"],
    // boys and girls (teenagers and children): a hoodie, jeans and sneakers each, for every season
    ["هودی پسرانه", "coat-blue.png", "لباس", clothes[4], "آقا", ["نوجوان", "کودک"], ["چهارفصل"], "استریت‌استایل", "نخ‌پنبه", "#000000"],
    ["شلوار جین پسرانه", "item_trousers_clean.png", "شلوار", pants[0], "آقا", ["نوجوان", "کودک"], ["چهارفصل"], "کژوال (روزمره)", "جین (دنیم)", "#00e5ff"],
    ["کتانی پسرانه", "shoe.png", "کفش", shoes[2], "آقا", ["نوجوان", "کودک"], ["چهارفصل"], "ورزشی", "چرم طبیعی", "#ffffff"],
    ["هودی دخترانه", "coat-blue.png", "لباس", clothes[4], "خانوم", ["نوجوان", "کودک"], ["چهارفصل"], "استریت‌استایل", "نخ‌پنبه", "#f3e0c7"],
    ["شلوار جین دخترانه", "item_trousers_clean.png", "شلوار", pants[0], "خانوم", ["نوجوان", "کودک"], ["چهارفصل"], "کژوال (روزمره)", "جین (دنیم)", "#00e5ff"],
    ["کتانی دخترانه", "shoe.png", "کفش", shoes[2], "خانوم", ["نوجوان", "کودک"], ["چهارفصل"], "ورزشی", "چرم طبیعی", "#ffffff"],
];

// two sample styles that use pictures of the website (so the Trend page has something from the database)
const sampleStyles = [
    { picture: "trend1.png", name: "استایل نمونه ۱ (تستی)", category: "مردانه", season: "بهار", occasion: "روزمره", fit: "معمولی" },
    { picture: "trend2.png", name: "استایل نمونه ۲ (تستی)", category: "زنانه", season: "پاییز", occasion: "رسمی", fit: "آزاد" },
];

// copies a seed picture into the uploads folder under a new random name
async function copyPicture(fileName) {
    const newName = `${crypto.randomUUID()}${path.extname(fileName)}`;
    await fs.copyFile(path.join(seedImages, fileName), path.join(config.uploadsDir, newName));
    return newName;
}

const args = process.argv.slice(2);
const existing = db.prepare("SELECT COUNT(*) AS n FROM products").get().n;

if (existing > 0 && !args.includes("--force")) {
    console.log(`The database already has ${existing} product(s), so no products were added. Use "npm run seed -- --force" to add them anyway.`);
} else {
    for (const [name, photo, mainCategory, subCategory, gender, ages, seasons, style, material, hex] of items) {
        createProduct(
            {
                name,
                mainCategory,
                subCategory,
                gender,
                ages,
                seasons,
                style,
                material,
                colorName: colors.find((color) => color.hex === hex)?.label ?? null,
                colorHex: hex,
                economic: { site: null, page: null, price: null },
                luxury: { site: null, page: null, price: null },
            },
            await copyPicture(photo)
        );
    }
    console.log(`Added ${items.length} products.`);
}

if (args.includes("--with-styles")) {
    for (const sample of sampleStyles) {
        const saved = createStyle(
            {
                name: sample.name,
                summary: "یک استایل نمونه برای تست صفحه‌ی ترندها",
                description: "این استایل فقط برای تست ساخته شده و با هوش مصنوعی ساخته نشده است. می‌توانید آن را حذف کنید.",
                tags: [sample.season, sample.occasion],
                category: sample.category,
                age: "بزرگسال",
                season: sample.season,
                occasion: sample.occasion,
                fit: sample.fit,
                productIds: [],
                writtenBy: "rules",
            },
            await copyPicture(sample.picture)
        );
        publishStyle(saved.id);
    }
    console.log(`Added ${sampleStyles.length} sample styles to the Trend page (delete one with DELETE /api/styles/<id>).`);
}
