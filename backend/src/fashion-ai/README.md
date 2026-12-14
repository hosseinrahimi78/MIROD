# fashion-ai

The AI code from the project **style-designer-API-AI** (your friend's project), copied here so it runs inside this backend.
Same folder names as in his project: `config/`, `services/`, `prompts/`, `utils/`.

**Not copied** (the backend has its own for these): `server.js`, `app.js`, `routes/`, `controllers/`, `middlewares/`, `swagger/`.

## How it is used

`src/ai.js` is the only file that talks to this folder:

| his function | used for |
|---|---|
| `services/image.service.js` → `generateFashionImage(images, { gender })` | the outfit picture from the product photos |
| `services/content.service.js` → `generatePersianContent(image, { gender })` | `bigTitle`, `smallTitle`, `description`, `tags` of the picture |
| `utils/image.utils.js` → `validateAndPrepareImage` | checks each product photo before it is sent |

His settings are read from `backend/.env` (same names as in his `.env.example`).

## What was changed in his files (women's and teenage styles)

Four files got one small change each, marked with the comment `[style-designer merge]`. All changes are
**optional parameters**: called the way his project calls them (no argument) they return exactly the same text as before.

| file | change |
|---|---|
| `prompts/image.prompt.js` | `buildFashionImagePrompt({ gender })`: `"female"` = women's fashion and a female model, `"boy"` / `"girl"` = teenage boy / girl model with a youth catalog look and an age-appropriate pose; default is `"male"` as before |
| `prompts/content.prompt.js` | `buildContentSystemPrompt({ gender })` and `buildContentUserPrompt({ gender })`: same values, the Persian example title says مردانه / زنانه / پسرانه / دخترانه |
| `services/image.service.js` | `generateFashionImage(images, { gender })` passes `gender` to the prompt (`male`, `female`, `boy`, `girl`) |
| `services/content.service.js` | `generatePersianContent(image, { gender })` passes `gender` to the prompts |

Nothing else was touched. To update his code later: replace the files, and keep (or ask him to add) these four small changes.
