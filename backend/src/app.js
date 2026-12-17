import express from "express";
import cors from "cors";
import { config } from "./config.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import { catalogRouter } from "./routes/catalog.js";
import { productsRouter } from "./routes/products.js";
import { stylesRouter } from "./routes/styles.js";
import { authRouter } from "./routes/auth.js";
import { profileRouter } from "./routes/profile.js";
import { smartRouter } from "./routes/smart.js";
import { thumbsRouter } from "./thumbs.js";

export const app = express();

app.disable("x-powered-by");
app.use(cors({ origin: config.allowedOrigins }));
app.use(express.json({ limit: "10kb" }));

// the product photos are public files: http://localhost:3001/uploads/<name>
app.use(
    "/uploads",
    express.static(config.uploadsDir, {
        index: false,
        dotfiles: "deny",
        setHeaders: (res) => res.set("X-Content-Type-Options", "nosniff"),
    })
);

// small copies of the photos for the lists: http://localhost:3001/thumbs/<name>
app.use("/thumbs", thumbsRouter);

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/catalog", catalogRouter);
app.use("/api/products", productsRouter);
app.use("/api/styles", stylesRouter);
app.use("/api/auth", authRouter);
app.use("/api/profile", profileRouter);
app.use("/api/smart", smartRouter);

app.use("/api", notFound);
app.use(errorHandler);
