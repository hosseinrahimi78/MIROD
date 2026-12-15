import trend1 from "../assets/images/trends/trend1.png";
import trend2 from "../assets/images/trends/trend2.png";
import trend3 from "../assets/images/trends/trend3.png";
import trend4 from "../assets/images/trends/trend4.png";
import trend5 from "../assets/images/trends/trend5.png";

import { ageOptions } from "./buildFilters"; // one list of ages for the whole project (the backend reads it too)

export { ageOptions };
const baseProducts = [
    { id: 1, name: "استایل اسپرت کژوال مردانه", category: "مردانه", age: "بزرگسال", occasion: "روزمره", season: "بهار", fit: "معمولی", image: trend1 },
    { id: 2, name: "استایل الگانـت پاییزه با بارانی زنانه", category: "زنانه", age: "بزرگسال", occasion: "رسمی", season: "پاییز", fit: "آزاد", image: trend2 },
    { id: 3, name: "استایل استریت‌ویر / خیابانی مردانه", category: "مردانه", age: "بزرگسال", occasion: "اسپرت", season: "زمستان", fit: "آزاد", image: trend3 },
    { id: 4, name: "استایل مینیمال لینن و ساحلی زنانه", category: "زنانه", age: "بزرگسال", occasion: "روزمره", season: "تابستان", fit: "آزاد", image: trend4 },
    { id: 5, name: "استایل فرمال و تاکسیدو کلاسیک مردانه", category: "مردانه", age: "بزرگسال", occasion: "رسمی", season: "زمستان", fit: "معمولی", image: trend5 },
    { id: 6, name: "استایل کژوال کودکانه", category: "مردانه", age: "کودک", occasion: "روزمره", season: "بهار", fit: "آزاد", image: trend1 },
    { id: 7, name: "استایل مهمانی دخترانه", category: "زنانه", age: "کودک", occasion: "مهمانی", season: "پاییز", fit: "آزاد", image: trend2 },
    { id: 8, name: "استایل ورزشی پسرانه", category: "مردانه", age: "کودک", occasion: "اسپرت", season: "تابستان", fit: "آزاد", image: trend3 },
    { id: 9, name: "استایل مدرسه نوجوان", category: "مردانه", age: "نوجوان", occasion: "روزمره", season: "پاییز", fit: "معمولی", image: trend5 },
    { id: 10, name: "استایل شهری دخترانه نوجوان", category: "زنانه", age: "نوجوان", occasion: "روزمره", season: "زمستان", fit: "آزاد", image: trend4 },
];
export const products = Array.from({ length: 4 }, (_, group) =>
    baseProducts.map((product) => ({
        ...product,
        id: product.id + group * baseProducts.length,
        subtitle: [product.category, product.age !== "بزرگسال" && product.age, product.occasion].filter(Boolean).join(" | "),
    }))
).flat();
// Gender has only two options: the age filter already says whether the style is for a child, a teenager or an adult.
// (For kids and teens, مردانه = boy and زنانه = girl.)
export const genderFilterOptions = ["مردانه", "زنانه"];
export const styleFilters = [
    { name: "gender", title: "جنسیت", field: "category", options: genderFilterOptions },
    // multi: the user can tick several ages at once (see FilterChips)
    { name: "age", title: "رده سنی", field: "age", options: ageOptions, multi: true },
    { name: "season", title: "فصل", field: "season", options: ["بهار", "تابستان", "پاییز", "زمستان"] },
    { name: "occasion", title: "مناسبت", field: "occasion", options: ["روزمره", "رسمی", "مهمانی", "اسپرت"] },
];
