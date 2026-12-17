// Reads the settings. Values come from the ".env" file (if it exists) or from the system.
import path from "node:path";
import { fileURLToPath } from "node:url";

try {
    process.loadEnvFile(); // loads backend/.env into process.env
} catch {
    // no .env file: the defaults below are used
}

// The AI code in src/fashion-ai (written by your friend) reads its settings from process.env with
// the names of HIS project. Here the missing ones get a default, and the older names used before
// the merge (IMAGE_MODEL, TEXT_MODEL, IMAGE_SIZE) still work. This file must be loaded before fashion-ai.
const env = process.env;
env.GAPGPT_BASE_URL ||= "https://api.gapgpt.ir/v1";
env.GAPGPT_IMAGE_MODEL ||= env.IMAGE_MODEL || "gpt-image-2.6-sunburst";
env.GAPGPT_TEXT_MODEL ||= env.TEXT_MODEL || "gpt-6-luna";
env.DEFAULT_IMAGE_SIZE ||= env.IMAGE_SIZE || "1024x1536"; // same proportions as the trend pictures

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."); // the backend folder

export const config = {
    port: Number(process.env.PORT) || 3001,
    host: process.env.HOST || "127.0.0.1",
    allowedOrigins: (process.env.ALLOWED_ORIGINS || "http://localhost:5173,http://127.0.0.1:5173")
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean),
    adminKey: process.env.ADMIN_KEY || "",
    adminPhone: process.env.ADMIN_PHONE || "09170656278",

    dbFile: path.join(root, "data", "app.db"), // the database is just this one file
    uploadsDir: path.join(root, "uploads"), // public product and avatar photos
    privateUploadsDir: path.join(root, "user-uploads"), // private full-body photos
    maxPhotoBytes: 5 * 1024 * 1024, // same 5 MB limit as the frontend
};
