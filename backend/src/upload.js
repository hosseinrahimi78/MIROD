// Receives the photo from the form and saves it safely.
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import multer from "multer";
import { config } from "./config.js";
import { deleteThumb } from "./thumbs.js";

// the photo first stays in memory; it is written to disk only after everything else is valid
const memoryUpload = () => multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: config.maxPhotoBytes, files: 2, fields: 20, fieldSize: 20 * 1024 },
});

export const receivePhoto = memoryUpload().single("photo");
export const receiveProfilePhotos = memoryUpload().fields([
    { name: "avatar", maxCount: 1 },
    { name: "smartPhoto", maxCount: 1 },
]);

// Look at the first bytes of the file to know what it REALLY is (the name/type sent by the browser can lie).
export function detectImageType(buffer) {
    if (buffer.length < 12) return null;
    if (buffer[0] === 0x89 && buffer.toString("latin1", 1, 4) === "PNG") return ".png";
    if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return ".jpg";
    if (buffer.toString("latin1", 0, 4) === "RIFF" && buffer.toString("latin1", 8, 12) === "WEBP") return ".webp";
    return null;
}

export const isAllowedImage = (buffer) => detectImageType(buffer) !== null;

// saves the photo under a random name (never the name the user sent) and returns that name
export async function savePhoto(buffer) {
    const fileName = `${crypto.randomUUID()}${detectImageType(buffer)}`;
    await fs.writeFile(path.join(config.uploadsDir, fileName), buffer);
    return fileName;
}

// Full-body profile photos are private and are never exposed by the public /uploads static route.
export async function savePrivatePhoto(buffer) {
    const fileName = `${crypto.randomUUID()}${detectImageType(buffer)}`;
    await fs.writeFile(path.join(config.privateUploadsDir, fileName), buffer);
    return fileName;
}

export async function deletePrivatePhoto(fileName) {
    if (!fileName || path.basename(fileName) !== fileName) return;
    await fs.rm(path.join(config.privateUploadsDir, fileName), { force: true });
}

// deletes the public photo and its small copy (see thumbs.js)
export async function deletePhoto(fileName) {
    await fs.rm(path.join(config.uploadsDir, fileName), { force: true });
    await deleteThumb(fileName);
}
