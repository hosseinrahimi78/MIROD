# style-designer backend

A small REST API (Node.js + Express + SQLite) for the website.
It does two jobs:
1. **The admin adds single products**, and they show up on the "Build Style" page.
2. **The admin creates styles with AI**: the backend picks matching products from the database, the AI makes a picture of the outfit and writes its texts, and a style the admin keeps shows up on the "Trends" page.

## Run it (two terminals)

You need Node.js 22.13 or newer (the database is built into Node, nothing to compile).
A yellow "SQLite is an experimental feature" warning in the terminal is normal.

```bash
# terminal 1 - the backend
cd backend
npm install        # only the first time
npm run dev        # API on http://localhost:3001

# terminal 2 - the website (from the project root)
npm run dev        # site on http://localhost:5173
```

The database is created by itself: `backend/data/app.db`. Uploaded photos go to `backend/uploads/`.
To start from zero, stop the server and delete those two folders.

## Test data

```bash
npm run seed                    # adds 24 test products: the 12 dummy ones of the website + extra ones, so every season works for men, women, boys and girls (with their photos)
npm run seed -- --with-styles   # also adds 2 sample styles to the Trend page
npm run seed -- --force         # adds the products even if the database already has some
```

## The API

| Method | Address | What it does |
|---|---|---|
| GET | `/api/health` | `{ ok: true }`, to check the server is alive |
| GET | `/api/catalog` | every allowed category / season / style / material / color |
| GET | `/api/products` | all products, newest first, in the same shape as `src/data/buildItems.js` |
| POST | `/api/products` | add one product (`multipart/form-data`, see below) |
| DELETE | `/api/products/:id` | delete one product and its photo (admin) |
| GET | `/api/styles` | the styles that are on the Trend page (same shape as `src/data/styleProducts.js`) |
| GET | `/api/styles/:id` | one style of the Trend page with the products it is made of (the outfit page) |
| GET | `/api/styles/drafts` | styles that were made but not kept yet (admin) |
| POST | `/api/styles/generate` | make a new style (admin). Body (JSON, all optional): `{ "category": "مردانه", "season": "بهار", "occasion": "رسمی" }`. Takes up to a few minutes. The result is a *draft* |
| POST | `/api/styles/:id/keep` | the admin agrees: the draft goes to the Trend page |
| DELETE | `/api/styles/:id` | throw a style away together with its picture |

`POST /api/products` fields: `name`, `category`, `seasons` (JSON list), `style`, `material`, `color`,
`economic` and `luxury` (JSON: `{ "site", "page", "price" }`), `photo` (JPG/PNG/WEBP, max 5 MB), and `genders` (JSON list: `["آقا"]`, `["خانوم"]` or both = for everyone).
Success = `201` + the saved product. Wrong data = `400` + `{ "error": "message", "fields": { ... } }`.

## Files

```
src/server.js            starts the server
src/app.js               middleware + routes
src/config.js            settings (.env)
src/db.js                the database and its table
src/catalog.js           allowed values + matching of typed Persian text
src/validate.js          checks the form data
src/upload.js            receives and saves the photo safely
src/seed.js              fills the database with the dummy products (npm run seed)
src/products.js          save / read products
src/styles.js            save / read styles
src/styleBuilder.js      "create style": chooses the products, asks the AI, builds the texts
src/ai.js                the bridge to src/fashion-ai (picture + text)
src/fashion-ai/          the AI code of your friend, kept as it is (see its README)
src/routes/              /api/products and /api/catalog
src/middleware/          admin check, error handling
```

## How "create style" works

1. **Products are chosen by rules, not by AI:** one top, one bottom, one pair of shoes and up to two accessories that fit the
   chosen gender and season (products with no gender fit everyone). It prefers pieces with the same style.
   If a hint is left on "automatic" it is chosen randomly. Not enough products = a clear error message.
2. **The AI code of your friend** (`src/fashion-ai`, see its README) makes the outfit picture from the product photos
   (`/images/edits`) and then looks at that picture and writes the Persian title, subtitle, description and tags (`/chat/completions`).
   Men's styles and women's styles use different wording.
3. If the text step fails, the texts are built from the product data (the admin is told when this happens).
4. The result is saved as a **draft**. Only after "ارسال استایل" (keep) it appears on the Trend page.
5. On the Trend page a card opens `/outfit/<id>`: the outfit page shows the title, subtitle, description, tags and the list of items
   (first the whole style, then the products it is made of).

Put your key in `backend/.env` as `GAPGPT_API_KEY=...` (see `.env.example`). Only one style is made at a time, because every one costs money.
Categories of a style: مردانه, زنانه, پسرانه, دخترانه (the last two are the teenage look and get the age "نوجوان", the others "بزرگسال").
Occasion and fit are not written by the AI code: they come from your choice in the admin card, then from the AI tags, then from the style of the products.

## Good to know

- `category` must be one of the sub-categories of the Build page (typing a unique part like `بلیزر` is enough);
  the Build page filters by them. The lists are read from `src/data/buildFilters.js`.
- `color` is matched to the 10 colors of the filter. Other colors (e.g. سرمه‌ای) are saved as text but are not matched by the color filter.
- **Security:** there is no login on the server yet, so `ADMIN_KEY` in `.env` is only a temporary password
  (also set `VITE_ADMIN_KEY` in the frontend `.env`). It is visible in the browser, so a real login is needed before going online.
