// The database: SQLite = a whole database inside one file (backend/data/app.db).
// It is built into Node.js itself ("node:sqlite"), so there is nothing to install or compile.
// The file and the table are created automatically.
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { config } from "./config.js";

fs.mkdirSync(path.dirname(config.dbFile), { recursive: true });
fs.mkdirSync(config.uploadsDir, { recursive: true });

export const db = new DatabaseSync(config.dbFile);

db.exec(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS products (
        id             INTEGER PRIMARY KEY AUTOINCREMENT,
        name           TEXT NOT NULL,
        main_category  TEXT NOT NULL,   -- لباس / شلوار / کفش / اکسسوری
        sub_category   TEXT NOT NULL,   -- e.g. کت تک و بلیزر (رسمی و اسپرت)
        gender         TEXT,            -- آقا / خانوم / پسر / دختر, or a JSON list of them (empty = unknown, fits everyone)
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
