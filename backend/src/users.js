import crypto from "node:crypto";
import { db } from "./db.js";

const selectByPhone = db.prepare("SELECT * FROM users WHERE phone = ?");
const selectById = db.prepare("SELECT * FROM users WHERE id = ?");
export const getUserById = (id) => selectById.get(id) ?? null;
const insertUser = db.prepare("INSERT INTO users (phone, name, avatar, body) VALUES (?, ?, ?, '{}')");
const updateProfile = db.prepare(`
    UPDATE users SET name = ?, avatar = ?, smart_photo = ?, body = ?,
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?
`);
const insertSession = db.prepare("INSERT INTO sessions (user_id, token_hash, expires_at) VALUES (?, ?, ?)");
const selectSession = db.prepare(`
    SELECT users.*, sessions.token_hash FROM sessions
    JOIN users ON users.id = sessions.user_id
    WHERE sessions.token_hash = ? AND sessions.expires_at > ?
`);
const deleteSession = db.prepare("DELETE FROM sessions WHERE token_hash = ?");
const deleteExpiredSessions = db.prepare("DELETE FROM sessions WHERE expires_at <= ?");

export const findUserByPhone = (phone) => selectByPhone.get(phone) ?? null;

export function createUser({ phone, name, avatar = null }) {
    const result = insertUser.run(phone, name, avatar);
    return selectById.get(result.lastInsertRowid);
}

export function toPublicUser(row) {
    if (!row) return null;
    return {
        id: row.id,
        phone: row.phone,
        name: row.name,
        avatar: row.avatar ? `/uploads/${row.avatar}` : null,
        smartPhoto: Boolean(row.smart_photo),
        body: JSON.parse(row.body || "{}"),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    };
}

export function saveProfile(userId, { name, avatar, smartPhoto, body }) {
    const current = selectById.get(userId);
    if (!current) return null;
    updateProfile.run(
        name,
        avatar === undefined ? current.avatar : avatar,
        smartPhoto === undefined ? current.smart_photo : smartPhoto,
        JSON.stringify(body),
        userId,
    );
    return selectById.get(userId);
}

export function createSession(userId) {
    const now = new Date();
    deleteExpiredSessions.run(now.toISOString());
    const token = crypto.randomBytes(32).toString("base64url");
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const expiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();
    insertSession.run(userId, tokenHash, expiresAt);
    return token;
}

export const findSessionUser = (tokenHash) => selectSession.get(tokenHash, new Date().toISOString()) ?? null;
export const revokeSession = (tokenHash) => deleteSession.run(tokenHash);
