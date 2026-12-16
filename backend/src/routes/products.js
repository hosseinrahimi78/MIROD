import { Router } from "express";
import { HttpError } from "../errors.js";
import { createProduct, deleteProduct, listProducts, listProductsPage } from "../products.js";
import { readPageQuery } from "../pagination.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { deletePhoto, isAllowedImage, receivePhoto, savePhoto } from "../upload.js";
import { validateProduct } from "../validate.js";

export const productsRouter = Router();

// an error can be a text or { site: "...", page: "..." } (price tiers)
const flat = (error) => (typeof error === "string" ? [error] : Object.values(error));

// GET /api/products -> every product (the Build Style page filters them itself)
productsRouter.get("/", (req, res) => {
    res.json(listProducts());
});

// GET /api/products/page?limit=30&before=<id>&q=<text> -> one page of the list for the admin panel
// answer: { total, items, hasMore }. A long list is never loaded at once.
productsRouter.get("/page", (req, res) => {
    res.json(listProductsPage(readPageQuery(req.query)));
});

// POST /api/products -> add one product (form with a photo)
productsRouter.post("/", requireAdmin, receivePhoto, async (req, res) => {
    const { errors, product } = validateProduct(req.body ?? {});

    if (!req.file) errors.photo = "تصویر محصول را اضافه کنید.";
    else if (!isAllowedImage(req.file.buffer)) errors.photo = "فقط عکس با فرمت JPG، PNG یا WEBP مجاز است.";

    if (Object.keys(errors).length > 0) {
        // `error` = one message to show, `fields` = the message of every wrong field
        return res.status(400).json({ error: Object.values(errors).flatMap(flat)[0], code: "VALIDATION", fields: errors });
    }

    const fileName = await savePhoto(req.file.buffer);
    try {
        res.status(201).json(createProduct(product, fileName));
    } catch (err) {
        await deletePhoto(fileName); // do not leave a photo without a product
        throw err;
    }
});

// DELETE /api/products/:id -> remove one product and its photo (styles made from it keep working,
// the outfit page just skips the missing product)
productsRouter.delete("/:id", requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) throw new HttpError(400, "شناسه معتبر نیست.", "INVALID_ID");

    const deleted = deleteProduct(id);
    if (!deleted) throw new HttpError(404, "محصولی با این شناسه پیدا نشد.", "PRODUCT_NOT_FOUND");
    if (deleted.imageFile) await deletePhoto(deleted.imageFile);
    res.status(204).end();
});
