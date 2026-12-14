/**
 * Persian marketing prompt. The generated fashion image is the only visual
 * source for the copy, not the original reference images.
 */

// [style-designer merge] optional { gender: "male" | "female" | "boy" | "girl" } added to both functions ("boy" / "girl" = teenagers).
// With no argument (or "male") the text is exactly the same as before.
export function buildContentSystemPrompt({ gender = "male" } = {}) {
  const mens = { female: "women's", boy: "teen boys'", girl: "teen girls'" }[gender] ?? "men's";
  return [
    `You are a senior Persian (Farsi) copywriter for a premium ${mens} fashion brand.`,
    "You write natural, elegant, commercially useful Persian fashion copy.",
    "You only use details that are clearly visible in the image you are given.",
    "Never invent brand names, materials, prices, availability, discounts or purchasing options.",
    "Never mention that an item can be bought or is on sale.",
    "Write in Persian only. Latin characters are allowed only for very common abbreviations; avoid them otherwise.",
    "Return only a valid JSON object. Do not add markdown, code fences or commentary.",
  ].join(" ");
}

export function buildContentUserPrompt({ gender = "male" } = {}) {
  const mens = { female: "women's", boy: "teen boys'", girl: "teen girls'" }[gender] ?? "men's";
  const person = { female: "woman", boy: "teenage boy", girl: "teenage girl" }[gender] ?? "man";
  const titleWord = { female: "زنانه", boy: "پسرانه", girl: "دخترانه" }[gender] ?? "مردانه";
  return [
    `Analyze the generated ${mens} fashion editorial image in this message.`,
    `The image shows one ${person} wearing one coordinated outfit. Describe that outfit and nothing else.`,
    "",
    "Return a JSON object with exactly these four fields:",
    "",
    `1. bigTitle: a short, attractive Persian title that describes the overall fashion style (for example: «استایل اسمارت کژوال ${titleWord}»).`,
    "2. smallTitle: one concise Persian subtitle that describes the outfit, its main garments, the color coordination and the styling character.",
    "3. description: one or two professional Persian marketing paragraphs. Explain the overall style, name the visible garments, explain the color coordination and the visual relationship between the pieces, mention visible accessories and footwear, suggest suitable occasions, and mention the season when it is clearly identifiable. Use natural, sophisticated Persian and avoid repetitive or generic sentences.",
    "4. tags: an array of 3 to 6 short Persian tags about style, season, occasion or usage (for example: «روزمره»، «بهاره»، «کاری»، «اسمارت کژوال»).",
    "",
    "Rules:",
    "- All text must be in Persian.",
    "- Only describe what is visible in this image.",
    "- Do not invent garment materials, brands, prices or details that cannot be identified from the image.",
    "- Do not claim that any item is available for purchase.",
    "- Do not mention economic options, discounts or purchasing conditions.",
    "- Do not repeat the same sentence pattern in the description.",
    "",
    "JSON shape to return:",
    "{",
    '  "bigTitle": "string",',
    '  "smallTitle": "string",',
    '  "description": "string",',
    '  "tags": ["string", "string", "string"]',
    "}",
  ].join("\n");
}

export default buildContentUserPrompt;
