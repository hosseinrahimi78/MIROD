// The database: SQLite = a whole database inside one file (backend/data/app.db).
// It is built into Node.js itself ("node:sqlite"), so there is nothing to install or compile.
// The file and the table are created automatically.
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { config } from "./config.js";
import { splitLegacyGenders } from "./catalog.js";

fs.mkdirSync(path.dirname(config.dbFile), { recursive: true });
fs.mkdirSync(config.uploadsDir, { recursive: true });
fs.mkdirSync(config.privateUploadsDir, { recursive: true });

export const db = new DatabaseSync(config.dbFile);

db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS products (
        id             INTEGER PRIMARY KEY AUTOINCREMENT,
        name           TEXT NOT NULL,
        main_category  TEXT NOT NULL,   -- لباس / شلوار / کفش / اکسسوری
        sub_category   TEXT NOT NULL,   -- e.g. کت تک و بلیزر (رسمی و اسپرت)
        gender         TEXT,            -- آقا / خانوم, or a JSON list of them (empty = unknown, fits everyone)
        ages           TEXT,            -- JSON list of the age groups: بزرگسال / نوجوان / کودک (added later, see the update below)
        seasons        TEXT NOT NULL,   -- JSON list, e.g. ["بهار","پاییز"]
        style          TEXT,
        material       TEXT,
        color_name     TEXT,            -- what the admin typed, e.g. سرمه‌ای
        color_hex      TEXT,            -- one of the filter colors (empty = not in the list)
        image          TEXT NOT NULL,   -- file name inside the uploads folder
        economic_site  TEXT,
        economic_page  TEXT,
        economic_price INTEGER,
        luxury_site    TEXT,
        luxury_page    TEXT,
        luxury_price   INTEGER,
        created_at     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );

    CREATE TABLE IF NOT EXISTS users (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        phone       TEXT NOT NULL UNIQUE,
        name        TEXT NOT NULL,
        avatar      TEXT,
        smart_photo TEXT,
        body        TEXT NOT NULL DEFAULT '{}',
        created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
        updated_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token_hash  TEXT NOT NULL UNIQUE,
        expires_at  TEXT NOT NULL,
        created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );

    CREATE TABLE IF NOT EXISTS styles (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        status      TEXT NOT NULL DEFAULT 'draft',  -- draft (waiting for the admin) / published (on the Trend page)
        name        TEXT NOT NULL,
        summary     TEXT,                           -- one sentence
        description TEXT,                           -- the long text
        tags        TEXT NOT NULL,                  -- JSON list, e.g. ["روزمره","بهار"]
        category    TEXT NOT NULL,                  -- مردانه / زنانه
        age         TEXT NOT NULL,
        season      TEXT NOT NULL,
        occasion    TEXT NOT NULL,
        fit         TEXT NOT NULL,
        image       TEXT NOT NULL,                  -- file name inside the uploads folder
        product_ids TEXT NOT NULL,                  -- JSON list of the products this style is made of
        written_by  TEXT NOT NULL,                  -- ai / rules (see styleBuilder.js)
        created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );
`);

// ---------- updates of a database that was made by an older version ----------
// (CREATE TABLE IF NOT EXISTS does not change a table that already exists, so new columns are added here.)
const hasColumn = (table, column) => db.prepare(`PRAGMA table_info(${table})`).all().some((c) => c.name === column);

// 1) products got an age group. Old rows: "پسر" / "دختر" were the teenage look -> gender آقا / خانوم + age نوجوان.
if (!hasColumn("products", "ages")) {
    db.exec("BEGIN");
    try {
        db.exec("ALTER TABLE products ADD COLUMN ages TEXT");
        const rows = db.prepare("SELECT id, gender FROM products").all();
        const update = db.prepare("UPDATE products SET gender = ?, ages = ? WHERE id = ?");
        for (const row of rows) {
            let old = [];
            if (row.gender === "هر دو") old = ["آقا", "خانوم"]; // saved by an even older version
            else if (row.gender?.startsWith("[")) old = JSON.parse(row.gender);
            else if (row.gender) old = [row.gender];

            const { genders, ages } = splitLegacyGenders(old);
            const gender = genders.length > 1 ? JSON.stringify(genders) : (genders[0] ?? null); // null = fits everyone, as before
            update.run(gender, JSON.stringify(ages.length ? ages : ["بزرگسال"]), row.id);
        }
        db.exec("COMMIT");
    } catch (error) {
        db.exec("ROLLBACK");
        throw error;
    }
}

// 2) styles: the category is only مردانه / زنانه now (the age is its own column). پسرانه / دخترانه were teenagers.
db.exec(`
    UPDATE styles SET category = 'مردانه', age = 'نوجوان' WHERE category = 'پسرانه';
    UPDATE styles SET category = 'زنانه',  age = 'نوجوان' WHERE category = 'دخترانه';
`);
