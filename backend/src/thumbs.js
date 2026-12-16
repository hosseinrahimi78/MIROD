// Small copies of the photos for the lists of the admin panel.
// A list shows 30 pictures at once and every original can be up to 5 MB, so the lists use /thumbs/<name>
// (a webp of at most 300x400, about 10-20 KB) instead of /uploads/<name>.
// A thumbnail is made the first time somebody asks for it (so the photos that were uploaded before this
// existed work too) and is kept in uploads/thumbs, so it is made only once.
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { Router } from "express";
import { config } from "./config.js";

const thumbsDir = path.join(config.uploadsDir, "thumbs");
// only the names that savePhoto makes: a random uuid + the type (nothing else can be asked, so no path tricks)
const photoName = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg|webp)$/;

const making = new Map(); // two requests for the same missing thumbnail make it only once

async function makeThumb(name, target) {
    await fs.mkdir(thumbsDir, { recursive: true });
    const temp = `${target}.${process.pid}.tmp`;
    await sharp(path.join(config.uploadsDir, name))
        .rotate() // follow the orientation the phone saved in the photo
        .resize({ width: 300, height: 400, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 80 })
        .toFile(temp);
    await fs.rename(temp, target); // the file appears whole or not at all
}

export const thumbsRouter = Router();

// GET /thumbs/<name>
thumbsRouter.get("/:name", async (req, res) => {
    const { name } = req.params;
    if (!photoName.test(name)) return res.status(404).end();

    const target = path.join(thumbsDir, `${name}.webp`);
    try {
        if (!(await fs.stat(target).catch(() => null))) {
            if (!making.has(target)) making.set(target, makeThumb(name, target).finally(() => making.delete(target)));
            await making.get(target);
        }
    } catch {
        // the original is missing or is not a readable picture: send the original (or nothing) instead of an error page
        return res.redirect(302, `/uploads/${name}`);
    }
    res.set({ "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" });
    res.type("image/webp").sendFile(target);
});

// called when a photo is deleted
export const deleteThumb = (name) => fs.rm(path.join(thumbsDir, `${name}.webp`), { force: true });
