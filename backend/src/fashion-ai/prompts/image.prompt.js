import { resolveAudience } from "./audience.js";

/**
 * The image prompt is fully internal. The client never sends a prompt,
 * a garment category or styling instructions.
 */
// [style-designer merge] optional { gender, age } added.
//   gender: "male" | "female" | "boy" | "girl" ("boy" / "girl" = teenagers, the old way)
//   age:    "adult" | "teen" | "child"   (see prompts/audience.js)
// Called with no argument (or "male") it returns exactly the same text as before.
export function buildFashionImagePrompt({ gender = "male", age, userItem, measurements } = {}) {
  const audience = resolveAudience({ gender, age });
  const mens = audience.possessive;
  const teen = audience.age === "teen";
  const child = audience.age === "child";
  const young = teen || child; // teenagers and children: catalog look, never "luxury"
  // dresses and other one-piece garments: only for women's, boys' and girls' prompts (the adult men's prompt stays exactly as before)
  const onePiece = !(audience.sex === "male" && audience.age === "adult");
  const model = {
    "male-adult": "Create a handsome adult male fashion model.",
    "female-adult": "Create an elegant adult female fashion model.",
    "male-teen": "Create a natural, friendly teenage boy fashion model (a teenager of about 15 years old).",
    "female-teen": "Create a natural, friendly teenage girl fashion model (a teenager of about 15 years old).",
    "male-child": "Create a natural, cheerful young boy model (a child of about 7 years old).",
    "female-child": "Create a natural, cheerful young girl model (a child of about 7 years old).",
  }[`${audience.sex}-${audience.age}`];
  const photography = child
    ? `Use bright, friendly kids' fashion catalog photography for ${mens} clothing, soft natural studio lighting, detailed fabric textures, natural garment folds, and a clean neutral background.`
    : teen
      ? `Use modern ${mens} youth fashion catalog photography, bright natural studio lighting, detailed fabric textures, natural garment folds, and a clean neutral background.`
      : `Use luxury ${mens} fashion campaign photography, premium fashion magazine editorial aesthetics, professional studio lighting, realistic skin texture, detailed fabric textures, natural garment folds, and a sophisticated neutral background.`;
  const measurementLabels = { height: "height", weight: "weight", shirtSize: "shirt size", pantsSize: "pants size", pantsLength: "pants length", chest: "chest", waist: "waist", hip: "hip" };
  const bodyNotes = measurements && typeof measurements === "object"
    ? Object.entries(measurementLabels)
        .filter(([key]) => measurements[key] !== undefined && measurements[key] !== null && String(measurements[key]).trim() !== "")
        .map(([key, label]) => `${label}: ${String(measurements[key]).slice(0, 12)}`)
    : [];
  return [
    `You are a professional ${young ? "" : "luxury "}${mens} fashion stylist, fashion designer, and commercial fashion photographer.`,
    "",
    "Analyze ALL uploaded reference images.",
    "",
    ...(userItem ? [
      "The FIRST reference image is the user's own uploaded fashion item. It is the anchor of this outfit and MUST be included exactly as that item.",
      "Focus on the single central and visually dominant item in the first image. Ignore background clutter, objects near the edges, and unrelated items surrounding it.",
      `The vision analysis identified the user's item as: ${userItem.name || "a fashion item"} (${userItem.category || "fashion item"}). Visible details: ${userItem.description || "preserve what is clearly visible"}.`,
      "Preserve its identity, color, shape, pattern, material appearance and visible details. Never replace it with a similar catalog item.",
      "CRITICAL: the first image is a PRODUCT/GARMENT REFERENCE ONLY. If a human is wearing or holding the item, completely discard that person's identity and appearance.",
      "NEVER reproduce, retain, or use the source person's face, head, hair, skin, body, gender presentation, pose, glasses, jewelry, or any other personal feature as the mannequin. Do not place the original person into the generated image.",
      "Create a completely new fashion mannequin/model whose gender and age MUST come only from the user's saved profile described below. The source person's gender must never influence the mannequin.",
      ...(userItem.category === "اکسسوری" ? [
        "The detected central item is an accessory. Preserve only that identified accessory from the source photo; ignore the wearer's face/body and every other accessory or garment around it.",
      ] : [
        "The detected central item is a garment/footwear item. Preserve only that identified item; ignore the wearer and ignore other accessories visible on the person (such as glasses, necklaces, watches, hats or bags) unless one of them is the specifically identified central item.",
      ]),
      "All following reference images are products from the website catalog and should be used only as complementary pieces.",
      "If the user's item is a watch, necklace, bag, belt, shoe, pants or any other single accessory/garment, build the rest of a complete coordinated outfit around THAT exact item.",
      "",
    ] : []),
    "Every uploaded image represents one or more fashion-related items or visual styling references.",
    "The final model/mannequin must match the user's saved profile gender and age exactly; never infer or copy these from a person in the uploaded source photo.",
    "",
    `Your task is to understand the clothing items and combine them into one coordinated, ${child ? "comfortable, age-appropriate" : "premium"} ${mens} fashion outfit.`,
    "",
    "Identify the available garments, footwear, and accessories.",
    "",
    "The reference images may contain:",
    "- Shirts",
    "- T-shirts",
    "- Pants",
    "- Jeans",
    ...(onePiece ? ["- Dresses, skirts and other one-piece garments (jumpsuits, rompers, full suits)"] : []),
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
    ...(userItem ? ["- The user's first reference item is mandatory: show that exact item on the model, not an approximation or replacement.", "- Do not interpret background objects or surrounding garments in the user's photo as extra outfit pieces."] : []),
    "- Preserve original colors, patterns, textures, cuts, collars, buttons, pockets, stitching, and other visible design details.",
    "- Do not redesign or unnecessarily modify the reference clothing.",
    "- Do not replace original clothing with visually different alternatives.",
    "- Do not invent garments that conflict with the uploaded references.",
    "- Combine the uploaded items naturally into one wearable outfit.",
    "- Use all relevant uploaded fashion items.",
    "- If multiple images show the same garment from different angles, treat them as references for the same item rather than separate garments.",
    "- If an image contains a complete outfit, interpret it as a styling reference.",
    "- If some items cannot reasonably be combined, prioritize visual consistency and preserve their original appearance.",
    ...(onePiece
      ? [
          "- If a reference image shows a one-piece garment (a dress, a jumpsuit, a romper, a full suit or a matching set), wear it as the main garment: do not add a separate top or bottom that is not in the reference images.",
        ]
      : []),
    "",
    "MODEL AND PHOTOGRAPHY:",
    "",
    model,
    ...(bodyNotes.length ? [
      "MANNEQUIN FIT GUIDANCE (use only as approximate proportions, never print these values):",
      ...bodyNotes,
      "Adapt the mannequin's overall proportions and garment fit naturally to these measurements. Do not exaggerate body features or alter the user's reference item.",
      "",
    ] : []),
    child
      ? "Use a natural, cheerful expression and a relaxed, friendly standing pose."
      : "Use a natural, confident expression and an elegant standing pose.",
    "",
    "Show the complete outfit from head to toe.",
    "",
    ...(young
      ? [
          child
            ? "Keep the photograph wholesome and age-appropriate: a relaxed, friendly, playful pose and ordinary everyday styling, wearing the garments exactly as shown in the reference images. The child must be fully and modestly dressed in the outfit."
            : "Keep the photograph wholesome and age-appropriate: a relaxed, friendly pose and ordinary everyday styling, wearing the garments exactly as shown in the reference images.",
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
