import { subOptions } from "../data/buildFilters";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// TODO: send the photo to the AI and return what it found in the picture
export async function analyzeItemPhoto(file) {
    console.log("TODO: send to the AI:", file.name);
    await wait(800);
    return {
        name: "کت بلیزر سرمه‌ای",
        category: subOptions.clothes[5], // must be one of the items of the category list
        genders: ["آقا"],
        seasons: ["بهار", "پاییز"],
        style: "اسمارت‌کژوال",
        material: "پشم و بافت",
        color: "سرمه‌ای",
    };
}

// Where the backend lives. Empty = same address as the website (the Vite proxy forwards /api to it).
const API = import.meta.env.VITE_API_URL ?? "";

// Only needed when the backend has an ADMIN_KEY (see backend/.env.example)
const adminHeaders = import.meta.env.VITE_ADMIN_KEY ? { "x-admin-key": import.meta.env.VITE_ADMIN_KEY } : {};

// One place for every request to the backend: adds the admin key, turns failures into an Error with a message to show.
async function apiRequest(path, options = {}) {
    let response;
    try {
        response = await fetch(`${API}${path}`, { ...options, headers: { ...adminHeaders, ...options.headers } });
    } catch {
        throw new Error("ارتباط با سرور برقرار نشد؛ مطمئن شوید بک‌اند روشن است.");
    }
    if (response.status === 204) return null; // success with nothing to read

    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error ?? "درخواست انجام نشد.");
    return data;
}

// POST the new product (fields + photo) to the backend.
export function addProduct({ photo, genders, seasons, economic, luxury, ...fields }) {
    const body = new FormData(); // a form with a file inside
    Object.entries(fields).forEach(([key, value]) => body.append(key, value));
    body.append("genders", JSON.stringify(genders)); // ["آقا"], ["خانوم"] or both
    body.append("seasons", JSON.stringify(seasons));
    body.append("economic", JSON.stringify(economic));
    body.append("luxury", JSON.stringify(luxury));
    body.append("photo", photo);

    // no Content-Type header here: the browser adds the right one for a form with a file
    return apiRequest("/api/products", { method: "POST", body });
}

// Asks the backend to build a style from the products in the database.
// hints = { category?, season?, occasion? } (empty = chosen automatically). Takes up to a minute or two.
export async function generateStyle(hints) {
    const style = await apiRequest("/api/styles/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(hints),
    });
    return { ...style, imageUrl: `${API}${style.image}` };
}

// The admin agrees: the style goes to the Trend page.
export const keepStyle = (id) => apiRequest(`/api/styles/${id}/keep`, { method: "POST" });

// The admin does not like it: delete the style and its picture.
export const discardStyle = (id) => apiRequest(`/api/styles/${id}`, { method: "DELETE" });
