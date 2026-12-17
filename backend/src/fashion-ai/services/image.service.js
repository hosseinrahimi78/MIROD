import { File } from "node:buffer";
import client, { assertOpenAIConfig } from "../config/openai.js";
import { buildFashionImagePrompt } from "../prompts/image.prompt.js";
import AppError from "../utils/app-error.js";
import { extensionForMimeType, mimeTypeFromBuffer } from "../utils/image.utils.js";

const IMAGE_DOWNLOAD_TIMEOUT_MS = Number(process.env.IMAGE_DOWNLOAD_TIMEOUT_MS) || 60000;
const MAX_DOWNLOAD_BYTES = 25 * 1024 * 1024;

// input_fidelity is only accepted by these models. GPT Image 2.x models must
// be called without it, so the value is sent only when the model supports it.
const INPUT_FIDELITY_MODELS = ["gpt-image-1.5", "gpt-image-1-mini"];

function supportsInputFidelity(model = "") {
  return INPUT_FIDELITY_MODELS.some((supported) => model === supported || model.startsWith(`${supported}-`));
}

function mapProviderError(error, requestLabel) {
  const providerStatus = Number(error?.status);
  const providerMessage = typeof error?.message === "string" ? error.message : "Unknown provider error";

  if (error?.name === "APIConnectionTimeoutError" || error?.name === "TimeoutError") {
    return new AppError(
      `${requestLabel} timed out. Please try again with the same images.`,
      504,
      "PROVIDER_TIMEOUT"
    );
  }

  if (error?.name === "APIConnectionError") {
    return new AppError(
      `${requestLabel} failed because the AI provider could not be reached.`,
      502,
      "PROVIDER_UNREACHABLE"
    );
  }

  if (providerStatus === 401 || providerStatus === 403) {
    return new AppError(
      `${requestLabel} failed because the AI provider rejected the credentials. Check GAPGPT_API_KEY.`,
      502,
      "PROVIDER_AUTH_ERROR"
    );
  }

  if (providerStatus === 429) {
    return new AppError(
      `${requestLabel} failed because the AI provider rate limit was reached. Please try again later.`,
      429,
      "PROVIDER_RATE_LIMIT"
    );
  }

  if (providerStatus === 400 || providerStatus === 422) {
    return new AppError(
      `${requestLabel} failed because the AI provider rejected the request. ${providerMessage}`,
      502,
      "PROVIDER_REQUEST_REJECTED"
    );
  }

  return new AppError(`${requestLabel} failed. ${providerMessage}`, 502, "IMAGE_GENERATION_FAILED");
}

async function downloadGeneratedImage(url) {
  let response;

  try {
    response = await fetch(url, {
      signal: AbortSignal.timeout(IMAGE_DOWNLOAD_TIMEOUT_MS),
      redirect: "follow",
    });
  } catch (error) {
    throw new AppError(
      `The generated image could not be downloaded. ${error?.message || "Network error."}`,
      502,
      "IMAGE_DOWNLOAD_FAILED"
    );
  }

  if (!response.ok) {
    throw new AppError(
      `The generated image could not be downloaded (status ${response.status}).`,
      502,
      "IMAGE_DOWNLOAD_FAILED"
    );
  }

  const contentLength = Number(response.headers.get("content-length"));

  if (Number.isFinite(contentLength) && contentLength > MAX_DOWNLOAD_BYTES) {
    throw new AppError(
      "The generated image is larger than the allowed download size.",
      502,
      "IMAGE_DOWNLOAD_TOO_LARGE"
    );
  }

  const buffer = Buffer.from(await response.arrayBuffer());

  if (buffer.length === 0) {
    throw new AppError("The generated image download returned no data.", 502, "IMAGE_DOWNLOAD_FAILED");
  }

  if (buffer.length > MAX_DOWNLOAD_BYTES) {
    throw new AppError(
      "The generated image is larger than the allowed download size.",
      502,
      "IMAGE_DOWNLOAD_TOO_LARGE"
    );
  }

  return buffer;
}

function extractImagePayload(response) {
  const item = response?.data?.[0];

  if (!item) {
    throw new AppError(
      "The image provider returned no image data.",
      502,
      "UNEXPECTED_PROVIDER_RESPONSE"
    );
  }

  return item;
}

/**
 * Generate one fashion editorial image from any number of reference images.
 * Returns { buffer, mimeType } and never writes to the filesystem.
 */
// [style-designer merge] optional second argument { gender: "male" | "female", age: "adult" | "teen" | "child" } (default = original behaviour)
export async function generateFashionImage(referenceImages, { gender, age, userItem, measurements } = {}) {
  assertOpenAIConfig();

  const model = process.env.GAPGPT_IMAGE_MODEL;

  if (!model) {
    throw new AppError(
      "The image model is not configured. Set GAPGPT_IMAGE_MODEL.",
      500,
      "CONFIGURATION_ERROR"
    );
  }

  if (!Array.isArray(referenceImages) || referenceImages.length === 0) {
    throw new AppError("No reference images were uploaded.", 400, "NO_IMAGES_UPLOADED");
  }

  // The OpenAI SDK needs uploadable file objects, not raw Buffers.
  const files = referenceImages.map(
    (image, index) =>
      new File([image.buffer], `reference-${index + 1}.${extensionForMimeType(image.mimeType)}`, {
        type: image.mimeType,
      })
  );

  const request = {
    model,
    image: files,
    prompt: buildFashionImagePrompt({ gender, age, userItem, measurements }),
    n: 1,
    size: process.env.DEFAULT_IMAGE_SIZE || "1024x1024",
    quality: process.env.DEFAULT_IMAGE_QUALITY || "low",
  };

  const inputFidelity = process.env.DEFAULT_INPUT_FIDELITY;

  if (inputFidelity && supportsInputFidelity(model)) {
    request.input_fidelity = inputFidelity;
  }

  let response;

  try {
    response = await client.images.edit(request);
  } catch (error) {
    console.error("[image.service] provider error", {
      model,
      status: error?.status,
      type: error?.type,
      message: error?.message,
      images: files.length,
    });
    throw mapProviderError(error, "Image generation");
  }

  const item = extractImagePayload(response);

  if (item.b64_json) {
    const buffer = Buffer.from(item.b64_json, "base64");

    if (buffer.length === 0) {
      throw new AppError(
        "The image provider returned empty image data.",
        502,
        "UNEXPECTED_PROVIDER_RESPONSE"
      );
    }

    return { buffer, mimeType: mimeTypeFromBuffer(buffer) };
  }

  if (item.url) {
    const buffer = await downloadGeneratedImage(item.url);

    return { buffer, mimeType: mimeTypeFromBuffer(buffer) };
  }

  throw new AppError(
    "The image provider returned an unsupported response format.",
    502,
    "UNEXPECTED_PROVIDER_RESPONSE"
  );
}

export default generateFashionImage;
