import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { analyzeUploadedFashionItem, AiError, describePicture, makeOutfitImage } from "./ai.js";
import { onePieceCategories } from "./catalog.js";
import { config } from "./config.js";
import { HttpError } from "./errors.js";
import { isAllowedImage } from "./upload.js";

const genderLabel = { male: "مردانه", female: "زنانه" };
const genderProduct = { male: "آقا", female: "خانوم" };
const ageLabel = (age) => age <= 12 ? "کودک" : age <= 17 ? "نوجوان" : "بزرگسال";
const agePrompt = (age) => age <= 12 ? "child" : age <= 17 ? "teen" : "adult";
const shuffle = (items) => [...items].map((item) => [Math.random(), item]).sort((a, b) => a[0] - b[0]).map(([, item]) => item);
const isOnePieceProduct = (product) => onePieceCategories.includes(product.subCategory);
const isGenderCompatible = (own, wanted) => !own || (Array.isArray(own) ? own.includes(wanted) : own === wanted);
const isAgeCompatible = (own, wanted) => Array.isArray(own) && own.includes(wanted);

function choose(list, attempt, used, preferredStyle) {
    const candidates = list.filter((item) => !used.has(item.id));
    if (!candidates.length) return null;
    const preferred = preferredStyle ? candidates.filter((item) => item.style === preferredStyle) : [];
    const pool = shuffle(preferred.length ? preferred : candidates);
    return pool[attempt % pool.length] ?? null;
}

function buildComplementSet(products, detected, profile, attempt) {
    const wantedGender = genderProduct[profile.gender];
    const wantedAge = ageLabel(profile.age);
    const pool = products.filter((item) => isGenderCompatible(item.gender, wantedGender) && isAgeCompatible(item.age, wantedAge));
    const ofKind = (kind) => pool.filter((item) => item.mainCategory === kind);
    const tops = ofKind("لباس").filter((item) => !isOnePieceProduct(item));
    const onePieces = ofKind("لباس").filter(isOnePieceProduct);
    const bottoms = ofKind("شلوار");
    const shoes = ofKind("کفش");
    const accessories = ofKind("اکسسوری");
    const selected = [];
    const used = new Set();
    let style = "";

    const add = (list) => {
        const item = choose(list, attempt + selected.length, used, style);
        if (!item) return false;
        selected.push(item);
        used.add(item.id);
        style ||= item.style || "";
        return true;
    };

    const userCategory = detected.mainCategory;
    const userIsOnePiece = userCategory === "لباس" && (detected.isOnePiece || onePieceCategories.includes(detected.subCategory));

    // The user's own item fills its category. Only the missing categories are selected from the catalog.
    if (userCategory === "لباس") {
        if (!userIsOnePiece && (!add(bottoms) || !add(shoes))) return null;
        if (userIsOnePiece && !add(shoes)) return null;
    } else if (userCategory === "شلوار") {
        if (!add(tops) || !add(shoes)) return null;
    } else if (userCategory === "کفش") {
        // A one-piece or a top + bottom completes the user's shoes.
        const useOnePiece = onePieces.length > 0 && (attempt % 3 === 0 || tops.length === 0 || bottoms.length === 0);
        if (useOnePiece) {
            if (!add(onePieces)) return null;
        } else if (!add(tops) || !add(bottoms)) {
            if (!add(onePieces)) return null;
        }
    } else if (userCategory === "اکسسوری") {
        const useOnePiece = onePieces.length > 0 && (attempt % 3 === 0 || tops.length === 0 || bottoms.length === 0);
        if (useOnePiece) {
            if (!add(onePieces)) return null;
        } else if (!add(tops) || !add(bottoms)) {
            if (!add(onePieces)) return null;
        }
        if (!add(shoes)) return null;
    } else {
        return null;
    }

    // Add one optional catalog accessory when the user's item is not already an accessory.
    if (userCategory !== "اکسسوری" && accessories.length) add(accessories);

    return selected;
}

function isCompleteRecommendation(items, detected) {
    if (!Array.isArray(items) || items.length < 1 || items.length > 4) return false;
    const categories = items.map((item) => item.mainCategory);
    const hasTop = items.some((item) => item.mainCategory === "لباس" && !isOnePieceProduct(item));
    const hasOnePiece = items.some((item) => item.mainCategory === "لباس" && isOnePieceProduct(item));
    const hasBottom = categories.includes("شلوار");
    const hasShoes = categories.includes("کفش");
    const categoryCounts = categories.reduce((counts, category) => ({ ...counts, [category]: (counts[category] || 0) + 1 }), {});
    if (Object.values(categoryCounts).some((count) => count > 1)) return false;
    if (hasOnePiece && (hasTop || hasBottom)) return false;
    if (detected.mainCategory === "لباس") return detected.isOnePiece || onePieceCategories.includes(detected.subCategory)
        ? hasShoes
        : hasBottom && hasShoes;
    if (detected.mainCategory === "شلوار") return hasTop && hasShoes;
    if (detected.mainCategory === "کفش") return hasOnePiece || (hasTop && hasBottom);
    if (detected.mainCategory === "اکسسوری") return hasShoes && (hasOnePiece || (hasTop && hasBottom));
    return false;
}

function aiRecommendedSets(recommendations, products, detected) {
    const byId = new Map(products.map((item) => [Number(item.id), item]));
    const sets = [];
    const signatures = new Set();
    for (const recommendation of recommendations || []) {
        const ids = [...new Set(recommendation.productIds || [])];
        const items = ids.map((id) => byId.get(Number(id))).filter(Boolean);
        if (items.length !== ids.length || !isCompleteRecommendation(items, detected)) continue;
        if (items.some((item) => item.mainCategory === detected.mainCategory && detected.mainCategory !== "اکسسوری")) continue;
        const signature = items.map((item) => item.id).sort((a, b) => a - b).join("-");
        if (signatures.has(signature)) continue;
        signatures.add(signature);
        sets.push(items);
        if (sets.length === 5) break;
    }
    return sets;
}

async function readProductPhoto(product) {
    const fileName = path.basename(product.image);
    return { buffer: await fs.readFile(path.join(config.uploadsDir, fileName)), fileName };
}

function fallbackCopy(items, detected, gender, age) {
    const audience = age <= 12 ? "کودک" : age <= 17 ? "نوجوان" : "بزرگسال";
    return {
        name: `استایل پیشنهادی ${genderLabel[gender]} ${audience}`,
        summary: `ترکیبی هماهنگ با ${detected.itemName} و اقلام منتخب فروشگاه.`,
        description: `در این ترکیب، آیتم اصلی ارسالی شما در کنار ${items.map((item) => item.name).join("، ")} قرار گرفته است تا یک استایل کامل و متناسب با جنسیت و رده سنی پروفایل شما شکل بگیرد.`,
        tags: ["پیشنهاد هوشمند", genderLabel[gender], audience],
    };
}

/**
 * Creates 2-5 ephemeral recommendations. Nothing is written to SQLite or the
 * uploads directory; all generated image buffers remain in memory and are
 * returned to the authenticated browser session.
 */
export async function makeSmartSuggestions(photo, profile, products, mode = "all") {
    if (!photo?.buffer?.length) throw new HttpError(400, "لطفاً عکس یک آیتم از استایل را ارسال کنید.", "PHOTO_REQUIRED");
    if (!["best", "all"].includes(mode)) throw new HttpError(400, "نوع درخواست پیشنهاد معتبر نیست.", "INVALID_SUGGESTION_MODE");
    if (!profile?.gender || !profile?.age || !["male", "female"].includes(profile.gender)) {
        throw new HttpError(403, "برای پیشنهاد هوشمند، ابتدا سن و جنسیت خود را در پروفایل تکمیل و ذخیره کنید.", "PROFILE_INCOMPLETE");
    }

    if (!products.length) {
        throw new HttpError(422, "هنوز محصولی در فروشگاه ثبت نشده است؛ برای پیشنهاد هوشمند ابتدا اقلام سایت را در پنل مدیریت اضافه کنید.", "NO_CATALOG_PRODUCTS");
    }
    const wantedGender = genderProduct[profile.gender];
    const wantedAge = ageLabel(profile.age);
    const eligibleProducts = products.filter((item) => isGenderCompatible(item.gender, wantedGender) && isAgeCompatible(item.age, wantedAge));
    if (!eligibleProducts.length) {
        throw new HttpError(422, `در فروشگاه محصولی متناسب با جنسیت و رده سنی ${wantedAge} شما وجود ندارد.`, "NO_PRODUCTS_FOR_PROFILE");
    }

    const detected = await analyzeUploadedFashionItem(photo, {
        catalog: eligibleProducts,
        profile: { gender: profile.gender, ageGroup: wantedAge },
    });
    if (!detected.isFashionItem || !detected.itemName || detected.confidence < 0.62) {
        throw new HttpError(
            422,
            "آیتم اصلی عکس به‌اندازه کافی واضح یا قابل تشخیص نیست. لطفاً از یک لباس، شلوار، کفش یا اکسسوری عکس واضح‌تری بگیرید و آن را در مرکز تصویر قرار دهید.",
            "ITEM_NOT_RECOGNIZED"
        );
    }

    // A clearly gender-specific item must not be put on a mannequin of the
    // opposite profile gender. Unisex and uncertain items remain compatible.
    if (detected.itemGender === "female" && profile.gender === "male") {
        throw new HttpError(
            422,
            "این آیتم طبق طراحی آن مخصوص خانم‌هاست و با جنسیت ثبت‌شده در پروفایل شما سازگار نیست. لطفاً آیتم مردانه یا مشترک (یونیسکس) ارسال کنید.",
            "ITEM_GENDER_MISMATCH"
        );
    }
    if (detected.itemGender === "male" && profile.gender === "female") {
        throw new HttpError(
            422,
            "این آیتم طبق طراحی آن مخصوص آقایان است و با جنسیت ثبت‌شده در پروفایل شما سازگار نیست. لطفاً آیتم زنانه یا مشترک (یونیسکس) ارسال کنید.",
            "ITEM_GENDER_MISMATCH"
        );
    }

    // Prioritize combinations chosen by the vision model after comparing the
    // uploaded item with real catalog metadata. Validate every returned ID and
    // category; fill any missing slots with safe rule-based combinations.
    // BEST mode selects exactly one combination and never prepares or renders alternatives.
    // ALL mode prepares up to five distinct combinations for the gallery.
    const candidates = aiRecommendedSets(detected.recommendations, eligibleProducts, detected);
    if (mode === "best") {
        let best = candidates[0] || null;
        for (let attempt = 0; !best && attempt < 80; attempt += 1) {
            const candidate = buildComplementSet(eligibleProducts, detected, profile, attempt);
            if (candidate && isCompleteRecommendation(candidate, detected)) best = candidate;
        }
        if (!best) {
            throw new HttpError(422, "محصولات کافی برای ساخت یک استایل کامل و هماهنگ با این آیتم وجود ندارد.", "NO_BEST_MATCH");
        }
        candidates.splice(0, candidates.length, best);
    } else {
        const signatures = new Set(candidates.map((items) => items.map((item) => item.id).sort((a, b) => a - b).join("-")));
        for (let attempt = 0; attempt < 80 && candidates.length < 5; attempt += 1) {
            const items = buildComplementSet(eligibleProducts, detected, profile, attempt);
            if (!items || !isCompleteRecommendation(items, detected)) continue;
            const signature = items.map((item) => item.id).sort((a, b) => a - b).join("-");
            if (signatures.has(signature)) continue;
            signatures.add(signature);
            candidates.push(items);
        }
        if (candidates.length < 2) {
            throw new HttpError(
                422,
                "تنوع اقلام فروشگاه برای ساخت حداقل دو استایل متفاوت با این آیتم کافی نیست. لطفاً محصولات بیشتری در دسته‌های مرتبط، متناسب با جنسیت و رده سنی کاربر ثبت کنید.",
                "NOT_ENOUGH_SUGGESTIONS"
            );
        }
    }

    const audience = { gender: profile.gender, age: agePrompt(profile.age), measurements: profile.measurements };
    const styles = [];
    for (const [index, items] of candidates.entries()) {
        try {
            const photos = [
                { buffer: detected.focusImage?.buffer || photo.buffer, fileName: "central-user-item.jpg" },
                ...await Promise.all(items.map(readProductPhoto)),
            ];
            const picture = await makeOutfitImage(photos, audience, {
                userItem: {
                    name: detected.itemName,
                    category: detected.mainCategory,
                    description: detected.description,
                },
            });
            if (!isAllowedImage(picture.buffer)) throw new AiError("تصویر استایل ساخته‌شده معتبر نیست؛ دوباره تلاش کنید.", "AI_NO_IMAGE");

            let copy;
            try {
                const content = await describePicture(picture, audience);
                copy = {
                    name: content.bigTitle,
                    summary: content.smallTitle,
                    description: content.description,
                    tags: content.tags,
                    writtenBy: "ai",
                };
            } catch (error) {
                console.error("Smart suggestion copy failed; using product-based text:", error?.message);
                copy = { ...fallbackCopy(items, detected, profile.gender, profile.age), writtenBy: "rules" };
            }

            styles.push({
            id: `smart-${crypto.randomUUID()}`,
            name: copy.name,
            summary: copy.summary,
            description: copy.description,
            tags: copy.tags,
            category: genderLabel[profile.gender],
            age: ageLabel(profile.age),
            season: copy.tags.find((tag) => ["بهار", "تابستان", "پاییز", "زمستان"].includes(tag)) || "چهارفصل",
            occasion: copy.tags.find((tag) => ["روزمره", "رسمی", "مهمانی", "اسپرت"].includes(tag)) || "روزمره",
            fit: "معمولی",
            writtenBy: copy.writtenBy,
            image: picture.buffer,
            userItem: {
                id: "user-item",
                name: detected.itemName,
                mainCategory: detected.mainCategory,
                subCategory: detected.subCategory,
                description: detected.description,
            },
                items,
                shopItems: items,
                order: index,
            });
        } catch (error) {
            console.error("Smart style image generation failed:", error?.message);
            if (mode === "all" && styles.length >= 2) break;
            throw error;
        }
    }

    return {
        detectedItem: {
            name: detected.itemName,
            mainCategory: detected.mainCategory,
            subCategory: detected.subCategory,
            confidence: detected.confidence,
        },
        styles,
        mode,
    };
}
