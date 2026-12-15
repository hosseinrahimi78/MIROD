import multer from "multer";
import { HttpError } from "../errors.js";

// unknown address under /api
export const notFound = (req, res) => res.status(404).json({ error: "آدرس پیدا نشد.", code: "NOT_FOUND" });

// Any error thrown inside a route ends up here, so the server never crashes and never leaks details.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
    if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({ error: "حجم عکس باید کمتر از ۵ مگابایت باشد.", code: "PAYLOAD_TOO_LARGE" });
        }
        return res.status(400).json({ error: "فرم ارسال‌شده معتبر نیست.", code: "INVALID_REQUEST" });
    }
    if (err instanceof HttpError) return res.status(err.status).json({ error: err.message, code: err.code });
    if (err.type === "entity.parse.failed") return res.status(400).json({ error: "درخواست معتبر نیست.", code: "INVALID_REQUEST" });

    console.error(err); // the details stay in the terminal only
    res.status(500).json({ error: "خطای داخلی سرور؛ دوباره تلاش کنید.", code: "SERVER_ERROR" });
}
