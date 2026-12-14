/**
 * The image prompt is fully internal. The client never sends a prompt,
 * a garment category or styling instructions.
 */
// [style-designer merge] optional { gender: "male" | "female" | "boy" | "girl" } added ("boy" / "girl" = teenagers).
// Called with no argument (or "male") it returns exactly the same text as before.
export function buildFashionImagePrompt({ gender = "male" } = {}) {
  const mens = { female: "women's", boy: "teen boys'", girl: "teen girls'" }[gender] ?? "men's";
  const teen = gender === "boy" || gender === "girl";
  const model = {
    female: "Create an elegant adult female fashion model.",
    boy: "Create a natural, friendly teenage boy fashion model (a teenager of about 15 years old).",
    girl: "Create a natural, friendly teenage girl fashion model (a teenager of about 15 years old).",
  }[gender] ?? "Create a handsome adult male fashion model.";
  const photography = teen
    ? `Use modern ${mens} youth fashion catalog photography, bright natural studio lighting, detailed fabric textures, natural garment folds, and a clean neutral background.`
    : `Use luxury ${mens} fashion campaign photography, premium fashion magazine editorial aesthetics, professional studio lighting, realistic skin texture, detailed fabric textures, natural garment folds, and a sophisticated neutral background.`;
  return [
    `You are a professional ${teen ? "" : "luxury "}${mens} fashion stylist, fashion designer, and commercial fashion photographer.`,
    "",
    "Analyze ALL uploaded reference images.",
    "",
    "Every uploaded image represents one or more fashion-related items or visual styling references.",
    "",
    `Your task is to understand the clothing items and combine them into one coordinated, premium ${mens} fashion outfit.`,
    "",
    "Identify the available garments, footwear, and accessories.",
    "",
    "The reference images may contain:",
    "- Shirts",
    "- T-shirts",
    "- Pants",
    "- Jeans",
    "- Coats",
    "- Jackets",
    "- Blazers",
    "- Shoes",
    "- Sneakers",
    "- Boots",
    "- Watches",
    "- Belts",
    "- Bags",
    `- Other ${mens} fashion accessories`,
    "",
    "IMPORTANT GARMENT PRESERVATION RULES:",
    "",
    "- Preserve the original visual identity of every identifiable garment.",
    "- Preserve original colors, patterns, textures, cuts, collars, buttons, pockets, stitching, and other visible design details.",
    "- Do not redesign or unnecessarily modify the reference clothing.",
    "- Do not replace original clothing with visually different alternatives.",
    "- Do not invent garments that conflict with the uploaded references.",
    "- Combine the uploaded items naturally into one wearable outfit.",
    "- Use all relevant uploaded fashion items.",
    "- If multiple images show the same garment from different angles, treat them as references for the same item rather than separate garments.",
    "- If an image contains a complete outfit, interpret it as a styling reference.",
    "- If some items cannot reasonably be combined, prioritize visual consistency and preserve their original appearance.",
    "",
    "MODEL AND PHOTOGRAPHY:",
    "",
    model,
    "",
    "Use a natural, confident expression and an elegant standing pose.",
    "",
    "Show the complete outfit from head to toe.",
    "",
    ...(teen
      ? [
          "Keep the photograph wholesome and age-appropriate: a relaxed, friendly pose and ordinary everyday styling, wearing the garments exactly as shown in the reference images.",
          "",
        ]
      : []),
    photography,
    "",
    "The final result must look like a real professional commercial fashion photoshoot.",
    "",
    "Generate exactly one image.",
  ].join("\n");
}

export default buildFashionImagePrompt;
