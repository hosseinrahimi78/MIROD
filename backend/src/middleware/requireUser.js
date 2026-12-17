import crypto from "node:crypto";
import { findSessionUser, toPublicUser } from "../users.js";

export function requireUser(req, res, next) {
    const header = req.get("authorization") || "";
    const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
    if (!token || token.length > 200) {
        return res.status(401).json({ error: "برای ادامه ابتدا وارد حساب کاربری شوید.", code: "UNAUTHORIZED" });
    }
    const hash = crypto.createHash("sha256").update(token).digest("hex");
    const row = findSessionUser(hash);
    if (!row) return res.status(401).json({ error: "نشست شما معتبر نیست؛ دوباره وارد شوید.", code: "SESSION_EXPIRED" });
    req.user = toPublicUser(row);
    req.userRecord = row;
    req.userId = row.id;
    req.sessionTokenHash = hash;
    next();
}
