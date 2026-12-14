
import golf from "../assets/images/categories/golf.webp";
import sport from "../assets/images/categories/sport.webp";
import layered from "../assets/images/categories/layered.png"
import business from "../assets/images/categories/business.png";
import smartCasual from "../assets/images/categories/casual.png";
const make = (id, name, tags, image) => ({
    id, name, image,
    subtitle: tags.map((tag) => `#${tag}`).join(" "),
});
export const suggestions = [
    make(1, "استایل گلف و تفریحی مرتب", ["بهار", "تابستان", "گلف", "گردش"], golf),
    make(2, "استایل اسپرت شهری", ["تابستان", "بهار", "روزمره"], sport),
    make(3, "استایل پاییزی لایه‌ای", ["پاییز", "دانشگاه", "خرید", "روزمره"], layered),
    make(4, "استایل بیزنس کژوال کلاسیک", ["قرار", "کاری", "پاییز"], business),
    make(5, "استایل اسمارت کژوال روزمره", ["دانشگاه", "کافه", "بهار", "تابستان"], smartCasual),
    make(6, "استایل پاییزی لایه‌ای", ["چهارفصل", "عروسی", "رسمی", "کاری"], layered),
    make(7, "استایل اسمارت کژوال روزمره", ["تابستان", "بهار", "عروسی", "روزمره"], smartCasual),
    make(8, "استایل بیزنس کژوال کلاسیک", ["پاییز", "دانشگاه", "خرید", "روزمره"], business),
    make(9, "استایل الگانت پاییزه با ترنچ‌کت زنانه", ["قرار", "کاری", "پاییز"], golf),
    make(10, "استایل اسپرت شهری", ["روزمره", "کاری", "بهار", "پاییز"], sport),
];
export const fetchSuggestions = () =>
    new Promise((resolve) => setTimeout(() => resolve(suggestions), 300));
