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
npm run seed                    # adds 24 test products: the 12 dummy ones of the website + extra ones, so every season works for men, women, boys and girls (boys and girls items are for teenagers and children). Needs the photos in backend/seed/images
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
| POST | `/api/styles/generate` | make a new style (admin). Body (JSON, all optional): `{ "category": "مردانه", "age": "کودک", "season": "بهار", "occasion": "رسمی" }`. `category` = gender (مردانه / زنانه), `age` = بزرگسال / نوجوان / کودک. Takes up to a few minutes. The result is a *draft* |
| POST | `/api/styles/:id/keep` | the admin agrees: the draft goes to the Trend page |
| DELETE | `/api/styles/:id` | throw a style away together with its picture |

`POST /api/products` fields: `name`, `category`, `seasons` (JSON list), `style`, `material`, `color`,
`economic` and `luxury` (JSON: `{ "site", "page", "price" }`), `photo` (JPG/PNG/WEBP, max 5 MB),
`genders` (JSON list: `["آقا"]`, `["خانوم"]` or both = for everyone) and `ages` (JSON list of بزرگسال / نوجوان / کودک, at least one).
Success = `201` + the saved product (it has `gender` and `age`: a list). Wrong data = `400` + `{ "error": "message", "code": "VALIDATION", "fields": { ... } }`.

Old requests still work: no `ages` = adult product, and the old `["پسر"]` / `["دختر"]` (the teenage look) are turned into gender + age نوجوان.

## Errors

Every failure is `{ "error": "پیام فارسی", "code": "SOME_CODE" }`. The website shows the message and the code, e.g.
*«برای رده سنی «کودک» هیچ محصولی در پایگاه داده نیست ... (کد خطا: NO_PRODUCTS_FOR_AGE)»*.
The list of codes is at the top of `src/errors.js`. The ones of "create style":

| code | meaning |
|---|---|
| `INVALID_HINT` | gender / age / season / occasion is not an allowed value (an old `پسرانه` / `دخترانه` gets an explanation) |
| `NO_PRODUCTS` | the database has no product at all |
| `NO_PRODUCTS_FOR_AGE` | the chosen age group has no product (the AI is not called, so no money is spent) |
| `NOT_ENOUGH_PRODUCTS` | some kinds (top / bottom / shoes) are missing for the chosen gender + age + season; the message names them |
| `BUSY` | a style is already being made |
| `AI_TIMEOUT` `AI_UNREACHABLE` `AI_AUTH` `AI_RATE_LIMIT` `AI_CONFIG` `AI_NO_IMAGE` `AI_FAILED` | the AI service had a problem |
| `AI_BLOCKED` | the AI service refused the request, often its safety filter (it is stricter for children and teenagers) |
| `PRODUCT_IMAGE_INVALID` | one of the product photos can't be used |
| `STYLE_NOT_FOUND` | the style was already sent or deleted |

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
   chosen gender, **age group** and season (products with no gender fit everyone; a product is used only for the age groups
   ticked in its form, so an adult item is never used for a child). It prefers pieces with the same style.
   If a hint is left on "automatic" it is chosen randomly. Not enough products = a clear error message with a code.
2. **The AI code of your friend** (`src/fashion-ai`, see its README) makes the outfit picture from the product photos
   (`/images/edits`) and then looks at that picture and writes the Persian title, subtitle, description and tags (`/chat/completions`).
   Men's styles and women's styles use different wording.
3. If the text step fails, the texts are built from the product data (the admin is told when this happens).
4. The result is saved as a **draft**. Only after "ارسال استایل" (keep) it appears on the Trend page.
5. On the Trend page a card opens `/outfit/<id>`: the outfit page shows the title, subtitle, description, tags and the list of items
   (first the whole style, then the products it is made of).

Put your key in `backend/.env` as `GAPGPT_API_KEY=...` (see `.env.example`). Only one style is made at a time, because every one costs money.
A style has a gender (مردانه / زنانه) and an age group (بزرگسال / نوجوان / کودک). For a child or a teenager, مردانه means a boy and زنانه means a girl:
the model in the picture and the Persian texts follow this (a man / woman, a teenage boy / girl, a young boy / girl).
The kids' prompts are written to be wholesome (ordinary everyday clothes, relaxed pose, fully dressed) and the texts describe only the clothes.
Occasion and fit are not written by the AI code: they come from your choice in the admin card, then from the AI tags, then from the style of the products.

## Good to know

- `category` must be one of the sub-categories of the Build page (typing a unique part like `بلیزر` is enough);
  the Build page filters by them. The lists are read from `src/data/buildFilters.js`.
- `color` is matched to the colors of the filter list (`colors` in `src/data/buildFilters.js`). The website sends the hex code of the menu item; a typed name
  (e.g. آبی) also works. A color that is not in the list is saved as text but is not matched by the color filter.
- An older database is updated by itself when the server starts: products get the `ages` column (the old `پسر` / `دختر` become gender + نوجوان),
  and old styles called پسرانه / دخترانه become مردانه / زنانه with the age نوجوان. Nothing to do by hand.
- **Security:** there is no login on the server yet, so `ADMIN_KEY` in `.env` is only a temporary password
  (also set `VITE_ADMIN_KEY` in the frontend `.env`). It is visible in the browser, so a real login is needed before going online.
