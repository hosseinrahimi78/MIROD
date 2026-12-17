/* global process */
import sharp from "sharp";
import client, { assertOpenAIConfig } from "../config/openai.js";
import { bufferToDataUrl } from "../utils/image.utils.js";
import { parseContentJson } from "./content.service.js";
import AppError from "../utils/app-error.js";

const ALLOWED_CATEGORIES = new Set(["لباس", "شلوار", "کفش", "اکسسوری"]);
const MAX_ANALYSIS_IMAGE_BYTES = 8 * 1024 * 1024;

function cleanText(value, max = 120) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, max) : "";
}

/**
 * Analyze the central, dominant fashion item in a user photo. The center crop
 * is sent alongside the full photo so surrounding objects are less likely to
 * distract the vision model.
 */
export async function analyzeUploadedFashionItem(image, { catalog = [], profile = {} } = {}) {
  assertOpenAIConfig();
  const model = process.env.GAPGPT_TEXT_MODEL;

  if (!model) {
    throw new AppError("The vision model is not configured.", 500, "CONFIGURATION_ERROR");
  }
  if (!image?.buffer?.length || image.buffer.length > MAX_ANALYSIS_IMAGE_BYTES) {
    throw new AppError("The uploaded image is empty or too large.", 400, "INVALID_USER_IMAGE");
  }

  let centerCrop;
  try {
    const rotated = await sharp(image.buffer, { failOn: "error" }).rotate().toBuffer({ resolveWithObject: true });
    const { width: imageWidth, height: imageHeight } = rotated.info;
    if (!imageWidth || !imageHeight) throw new Error("Missing image dimensions");
    const width = Math.max(1, Math.round(imageWidth * 0.82));
    const height = Math.max(1, Math.round(imageHeight * 0.82));
    centerCrop = await sharp(rotated.data, { failOn: "error" })
      .extract({
        left: Math.floor((imageWidth - width) / 2),
        top: Math.floor((imageHeight - height) / 2),
        width,
        height,
      })
      .jpeg({ quality: 90 })
      .toBuffer();
  } catch {
    throw new AppError("عکس قابل خواندن نیست؛ لطفاً یک عکس سالم با فرمت JPG، PNG یا WEBP ارسال کنید.", 422, "INVALID_USER_IMAGE");
  }

  const fullDataUrl = bufferToDataUrl(image.buffer, image.mimeType);
  const cropDataUrl = bufferToDataUrl(centerCrop, "image/jpeg");
  let completion;
  try {
    completion = await client.chat.completions.create({
      model,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: [
            "You are a careful fashion-item vision classifier.",
            "Your only task is to identify the single most central and visually dominant fashion item in the user's photo.",
            "The first image is a center crop and should receive the strongest attention; the second image is the full photo for context.",
            "Ignore background objects, objects near the edges, other clothes lying around, people, furniture, packaging and unrelated accessories unless one of them is clearly the central dominant subject.",
            "The subject may be ANY fashion item: shirt, top, coat, dress, skirt, pants, jeans, shoes, sneakers, boots, watch, necklace, bracelet, bag, belt, hat, scarf or another wearable accessory.",
            "Classify the garment's conventional intended gender from its design, cut and styling, NOT from the sex or gender of the person wearing it. A person can wear an item that is not designed for their gender.",
            "Use itemGender='female' only for clearly women-specific designs (for example a clearly feminine dress or skirt); use 'male' only for clearly men-specific designs; use 'unisex' for genuinely gender-neutral items such as many basic T-shirts, sneakers, watches, bags and jewelry; use 'unknown' whenever this cannot be judged confidently. Do not guess.",
            "If the photo shows a person wearing the item, ignore the person's identity, face, hair, body, pose, glasses and other accessories. Identify only the central dominant fashion item.",
            "Do not reject a photo merely because it contains several objects; choose the central dominant item.",
            "If the central subject is not a fashion item, or is too blurry/occluded/ambiguous to identify with reasonable confidence, set isFashionItem=false and confidence below 0.6.",
            "Use exactly one mainCategory from: لباس, شلوار, کفش, اکسسوری. Use نامشخص only when it cannot be identified.",
            "A dress, jumpsuit, skirt-like one-piece or full garment belongs to لباس; trousers and jeans belong to شلوار; shoes/boots/sneakers belong to کفش; watches/jewelry/bags/belts/hats belong to اکسسوری.",
            "You are also given a catalog of real website products. Compare the central uploaded item with the catalog by color, visual style, formality and intended use, then propose 2 to 5 DISTINCT complementary product combinations, best match first.",
            "Never invent product IDs. Every product ID in recommendations must exist in the supplied catalog. Only choose products appropriate for the user's supplied gender and age group.",
            "Each recommendation must complete the user's own item: a normal top needs pants + shoes; pants need a top + shoes; shoes need a top + pants or a one-piece garment; an accessory needs a top + pants + shoes or a one-piece garment + shoes; a one-piece garment needs shoes.",
            "Return only a JSON object in Persian, with no markdown or extra text.",
          ].join(" "),
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: [
                "فقط آیتم اصلی و غالبی را تشخیص بده که در مرکز عکس قرار دارد.",
                "جنسیت مناسب خودِ طراحی آیتم را تشخیص بده، نه جنسیت فردی که آن را پوشیده است. اگر آیتم واقعاً مشترک است unisex و اگر مطمئن نیستی unknown اعلام کن.",
                "اگر آیتم تن یک شخص است، خود شخص، چهره، بدن، مو، ژست، عینک و اکسسوری‌های دیگر او موضوع عکس نیستند؛ فقط آیتم مرکزی را بررسی کن.",
                "اگر اطراف آن لباس‌ها یا وسایل دیگری وجود دارد، آن‌ها را نادیده بگیر.",
                "اگر عکس تار است یا نمی‌توانی با اطمینان کافی تشخیص بدهی، آن را نامشخص اعلام کن.",
                `User profile target: gender=${profile.gender === "female" ? "زنانه" : "مردانه"}, ageGroup=${profile.ageGroup || "نامشخص"}.`,
                "Website product catalog (choose only by these IDs; metadata includes category, style, color, material and seasons):",
                JSON.stringify(catalog.slice(0, 120).map((item) => ({
                    id: item.id,
                    name: item.name,
                    mainCategory: item.mainCategory,
                    subCategory: item.subCategory,
                    style: item.style,
                    color: item.colorName,
                    material: item.material,
                    seasons: item.season,
                }))),
                "JSON fields: isFashionItem (boolean), mainCategory (لباس|شلوار|کفش|اکسسوری|نامشخص), subCategory (short Persian label), itemName (short Persian name), description (visible details only), isOnePiece (boolean), confidence (number 0..1), itemGender (male|female|unisex|unknown), genderConfidence (number 0..1), recommendations (array of objects: { productIds: number[] }).",
              ].join("\n"),
            },
            { type: "image_url", image_url: { url: cropDataUrl, detail: "high" } },
            { type: "image_url", image_url: { url: fullDataUrl, detail: "high" } },
          ],
        },
      ],
    });
  } catch (error) {
    const status = Number(error?.status);
    if (error?.name === "APIConnectionTimeoutError" || error?.name === "TimeoutError") {
      throw new AppError("تشخیص عکس بیش از حد طول کشید؛ لطفاً دوباره تلاش کنید.", 504, "PROVIDER_TIMEOUT");
    }
    if (status === 401 || status === 403) throw new AppError("تنظیمات دسترسی هوش مصنوعی معتبر نیست.", 502, "PROVIDER_AUTH_ERROR");
    if (status === 429) throw new AppError("تعداد درخواست‌های هوش مصنوعی زیاد است؛ کمی بعد دوباره تلاش کنید.", 429, "PROVIDER_RATE_LIMIT");
    console.error("[item-analysis] provider error", { status, message: error?.message });
    throw new AppError("تشخیص آیتم در تصویر انجام نشد؛ لطفاً دوباره تلاش کنید.", 502, "ITEM_ANALYSIS_FAILED");
  }

  const raw = completion?.choices?.[0]?.message?.content;
  const payload = parseContentJson(Array.isArray(raw) ? raw.map((part) => part?.text || "").join("") : raw);
  const confidence = Math.max(0, Math.min(1, Number(payload.confidence) || 0));
  const mainCategory = cleanText(payload.mainCategory, 30);
  const isFashionItem = payload.isFashionItem === true && ALLOWED_CATEGORIES.has(mainCategory);
  const rawItemGender = cleanText(payload.itemGender, 20).toLowerCase();
  const genderConfidence = Math.max(0, Math.min(1, Number(payload.genderConfidence) || 0));
  const itemGender = ["male", "female", "unisex"].includes(rawItemGender) && genderConfidence >= 0.72
    ? rawItemGender
    : "unknown";

  return {
    isFashionItem: isFashionItem && confidence >= 0.62,
    mainCategory: ALLOWED_CATEGORIES.has(mainCategory) ? mainCategory : "نامشخص",
    subCategory: cleanText(payload.subCategory, 80),
    itemName: cleanText(payload.itemName, 100),
    description: cleanText(payload.description, 500),
    isOnePiece: payload.isOnePiece === true,
    itemGender,
    genderConfidence,
    confidence,
    // The generation model receives this center-focused crop instead of the
    // entire cluttered photo, so unrelated objects around the item are omitted.
    focusImage: { buffer: centerCrop, mimeType: "image/jpeg" },
    recommendations: Array.isArray(payload.recommendations)
      ? payload.recommendations.slice(0, 5).map((entry) => ({
          productIds: Array.isArray(entry?.productIds) ? entry.productIds.map(Number).filter(Number.isInteger) : [],
        }))
      : [],
  };
}

export default analyzeUploadedFashionItem;
