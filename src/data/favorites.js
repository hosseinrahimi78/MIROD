import trend1 from "../assets/images/trends/trend1.png";
import trend2 from "../assets/images/trends/trend2.png";
import trend3 from "../assets/images/trends/trend3.png";
import trend4 from "../assets/images/trends/trend4.png";
import trend5 from "../assets/images/trends/trend5.png";

// ---------- DUMMY DATA ----------
// Only sets can be favorites (single items have no heart), so every item here is a set.
// Each favorite: { id, name, category, subtitle, image, savedAt }
const make = (id, name, tags, image, savedAt) => ({
    id, name, image, savedAt,
    category: "ست ها",
    subtitle: tags.map((tag) => `#${tag}`).join(" "),
});

export const favoriteItems = [
    make(2, "استایل مینیمال لینن و ساحلی زنانه", ["تابستان", "بهار", "روزمره"], trend2, "2026-11-27"),
    make(3, "استایل استریت‌ویر / خیابانی مردانه", ["پاییز", "دانشگاه", "جدید", "روزمره"], trend3, "2026-11-25"),
    make(5, "استایل اسمارت کژوال مردانه", ["روزمره", "کاری", "بهار", "پاییز"], trend1, "2026-11-20"),
    make(7, "استایل الگانت پاییزه با ترنچ‌کت زنانه", ["قرار", "کاری", "پاییز"], trend4, "2026-11-15"),
    make(9, "استایل فرمال و تاکسیدو کلاسیک مردانه", ["بهارفصل", "عروسی", "رسمی", "کاری"], trend5, "2026-11-10"),
];

// Set to true to see the "your list is empty" screen.
const SIMULATE_EMPTY = false;

// TODO: replace the body with a real request, e.g.
//   const response = await fetch("/api/favorites"); return response.json();
export const fetchFavorites = () =>
    new Promise((resolve) => setTimeout(() => resolve(SIMULATE_EMPTY ? [] : favoriteItems), 300));

// TODO: replace with something like  fetch(`/api/favorites/${id}`, { method: "DELETE" })
export const removeFavorite = (id) => Promise.resolve(id);
