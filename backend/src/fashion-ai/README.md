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

## What was changed in his files (women's, teenage and children's styles)

Four files got a small change each, marked with the comment `[style-designer merge]`, and one NEW file was added.
All changes are **optional parameters**: called the way his project calls them (no argument) they return exactly the same text as before
(this was checked by comparing the old and the new prompts, for no argument and for every `gender` value).

| file | change |
|---|---|
| `prompts/audience.js` (**new**) | `resolveAudience({ gender, age })` turns the choice into the words of the prompts (men's / women's / teen boys' / ... , man / woman / teenage boy / young girl ..., and the Persian word مردانه / زنانه / پسرانه / دخترانه). `gender`: `"male"`, `"female"`, or the old `"boy"` / `"girl"` (= teenagers). `age`: `"adult"`, `"teen"`, `"child"` |
| `prompts/image.prompt.js` | `buildFashionImagePrompt({ gender, age })`: women's fashion with a female model, teenage boy / girl (about 15) with a youth catalog look, or a young boy / girl (about 7) with a kids' catalog look, a cheerful relaxed pose and a note that the child is fully and modestly dressed. Adults keep the luxury campaign look |
| `prompts/content.prompt.js` | `buildContentSystemPrompt({ gender, age })` and `buildContentUserPrompt({ gender, age })`: same values; the Persian example title says مردانه / زنانه / پسرانه / دخترانه; for a child the text must describe only the clothes |
| `services/image.service.js` | `generateFashionImage(images, { gender, age })` passes both to the prompt |
| `services/content.service.js` | `generatePersianContent(image, { gender, age })` passes both to the prompts |

Nothing else was touched. To update his code later: replace the files, and keep (or ask him to add) these small changes.
