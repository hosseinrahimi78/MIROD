import { Router } from "express";
import { categoryGroups, colors, genderOptions, materials, seasons, styles } from "../catalog.js";

export const catalogRouter = Router();

// GET /api/catalog -> every allowed choice (handy for drop-down lists in the admin form later)
catalogRouter.get("/", (req, res) => {
    res.json({ categories: categoryGroups, genders: genderOptions, seasons, styles, materials, colors });
});
