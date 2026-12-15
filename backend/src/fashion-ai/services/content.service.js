import client, { assertOpenAIConfig } from "../config/openai.js";
import { buildContentSystemPrompt, buildContentUserPrompt } from "../prompts/content.prompt.js";
import AppError from "../utils/app-error.js";
import { bufferToDataUrl } from "../utils/image.utils.js";

const MIN_TAGS = 3;
const MAX_TAGS = 6;

function stripCodeFences(text) {
  return String(text)
    .replace(/^\uFEFF/, "")
    .replace(/```json/gi, "```")
    .replace(/```/g, "")
    .trim();
}

/**
 * The model is asked for JSON, but some providers still wrap it in prose or
 * code fences. Parse defensively and never leak the raw text to the client.
 */
export function parseContentJson(raw) {
  if (typeof raw !== "string" || raw.trim() === "") {
    throw new AppError(
      "The language model returned an empty response.",
      502,
      "INVALID_CONTENT_RESPONSE"
    );
  }

  const cleaned = stripCodeFences(raw);

  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");

    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        // fall through to the shared error below
      }
    }

    throw new AppError(
      "The language model response was not valid JSON.",
      502,
      "INVALID_CONTENT_RESPONSE"
    );
  }
}

function readRequiredString(value, fieldName) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new AppError(
      `The generated content is missing a valid "${fieldName}".`,
      502,
      "INVALID_CONTENT_RESPONSE"
    );
  }

  return value.trim();
}

function readTags(value) {
  if (!Array.isArray(value)) {
    throw new AppError(
      'The generated content has no valid "tags" array.',
      502,
      "INVALID_CONTENT_RESPONSE"
    );
  }

  const tags = [...new Set(value.map((tag) => (typeof tag === "string" ? tag.trim() : "")).filter(Boolean))];

  if (tags.length < MIN_TAGS || tags.length > MAX_TAGS) {
    throw new AppError(
      `The generated content must contain ${MIN_TAGS} to ${MAX_TAGS} tags.`,
      502,
      "INVALID_CONTENT_RESPONSE"
    );
  }

  return tags;
}

export function normalizeContent(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new AppError(
      "The language model did not return a JSON object.",
      502,
      "INVALID_CONTENT_RESPONSE"
    );
  }

  return {
    bigTitle: readRequiredString(payload.bigTitle, "bigTitle"),
    smallTitle: readRequiredString(payload.smallTitle, "smallTitle"),
    description: readRequiredString(payload.description, "description"),
    tags: readTags(payload.tags),
  };
}

/**
 * Analyze the generated image with a vision model and produce Persian
 * marketing content.
 */
// [style-designer merge] optional second argument { gender: "male" | "female", age: "adult" | "teen" | "child" } (default = original behaviour)
export async function generatePersianContent(generatedImage, { gender, age } = {}) {
  assertOpenAIConfig();

  const model = process.env.GAPGPT_TEXT_MODEL;

  if (!model) {
    throw new AppError(
      "The vision model is not configured. Set GAPGPT_TEXT_MODEL to a vision-capable model.",
      500,
      "CONFIGURATION_ERROR"
    );
  }

  if (!generatedImage?.buffer?.length) {
    throw new AppError(
      "No generated image was provided for content generation.",
      500,
      "MISSING_GENERATED_IMAGE"
    );
  }

  const dataUrl = bufferToDataUrl(generatedImage.buffer, generatedImage.mimeType);
  let completion;

  try {
    completion = await client.chat.completions.create({
      model,
      messages: [
        { role: "system", content: buildContentSystemPrompt({ gender, age }) },
        {
          role: "user",
          content: [
            { type: "text", text: buildContentUserPrompt({ gender, age }) },
            { type: "image_url", image_url: { url: dataUrl, detail: "high" } },
          ],
        },
      ],
      response_format: { type: "json_object" },
    });
  } catch (error) {
    const providerStatus = Number(error?.status);

    console.error("[content.service] provider error", {
      model,
      status: providerStatus,
      type: error?.type,
      message: error?.message,
    });

    if (error?.name === "APIConnectionTimeoutError" || error?.name === "TimeoutError") {
      throw new AppError(
        "Persian content generation timed out.",
        504,
        "CONTENT_GENERATION_FAILED"
      );
    }

    if (providerStatus === 401 || providerStatus === 403) {
      throw new AppError(
        "Content generation failed because the AI provider rejected the credentials. Check GAPGPT_API_KEY.",
        502,
        "PROVIDER_AUTH_ERROR"
      );
    }

    if (providerStatus === 429) {
      throw new AppError(
        "Content generation failed because the AI provider rate limit was reached. Please try again later.",
        429,
        "PROVIDER_RATE_LIMIT"
      );
    }

    throw new AppError("Content generation failed at the AI provider.", 502, "CONTENT_GENERATION_FAILED");
  }

  const rawContent = completion?.choices?.[0]?.message?.content;

  const content = Array.isArray(rawContent)
    ? rawContent
        .map((part) => (typeof part === "string" ? part : part?.text || ""))
        .join("")
        .trim()
    : rawContent;

  return normalizeContent(parseContentJson(content));
}

export default generatePersianContent;
