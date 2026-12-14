import OpenAI from "openai";
import "dotenv/config";
import AppError from "../utils/app-error.js";

const timeout = Number(process.env.PROVIDER_TIMEOUT_MS) || 180000;

// The SDK throws in its constructor when no key is present. A placeholder keeps
// the server (and Swagger) running; assertOpenAIConfig() still blocks every
// provider call until a real key is configured.
const PLACEHOLDER_API_KEY = "missing-gapgpt-api-key";

const client = new OpenAI({
  baseURL: process.env.GAPGPT_BASE_URL || "https://api.gapgpt.ir/v1",
  apiKey: process.env.GAPGPT_API_KEY || PLACEHOLDER_API_KEY,
  timeout,
  maxRetries: 1,
});

/**
 * Fail fast with a clear message when the provider configuration is missing.
 * The API key value is never logged or returned to the client.
 */
export function assertOpenAIConfig() {
  const missing = [];

  if (!process.env.GAPGPT_API_KEY) missing.push("GAPGPT_API_KEY");
  if (!process.env.GAPGPT_BASE_URL) missing.push("GAPGPT_BASE_URL");

  if (missing.length > 0) {
    throw new AppError(
      `The AI provider is not configured. Missing environment variable(s): ${missing.join(", ")}.`,
      500,
      "CONFIGURATION_ERROR"
    );
  }
}

export default client;
