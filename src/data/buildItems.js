import coat from "../assets/images/items/coat.png";
import coatBlue from "../assets/images/items/coat-blue.png";
import polo from "../assets/images/items/item_polo_clean.png";
import trousers from "../assets/images/items/item_trousers_clean.png";
import belt from "../assets/images/items/belt.png";
import shoe from "../assets/images/items/shoe.png";
import { subOptions } from "./buildFilters";

// ---------- DUMMY DATA (replace with your API later) ----------
// Each item: id, name, subtitle, image, mainCategory, subCategory, gender, age (array), season (array),
//            style, material, color (hex)
const allSeasons = ["بهار", "تابستان", "پاییز", "زمستان", "چهارفصل"];

const make = (id, name, image, mainCategory, subCategory, gender, seasons, style, material, color, tags) => ({
    id, name, image, mainCategory, subCategory, gender, style, material, color,
    age: ["بزرگسال"], // the dummy items are for adults (the real products get this from the admin form)
    season: seasons.includes("چهارفصل") ? allSeasons : seasons, // "all seasons" matches every season
    subtitle: tags.map((tag) => `#${tag}`).join(" "),
    fit: "contain",
    mediaClass: "bg-[#e9e5dc]",
    favoritable: false, // single items can't be added to favorites (no heart)
});

const { clothes, pants, shoes, accessories } = subOptions;

const baseItems = [
    make(1, "کفش لوفر چرمی", shoe, "کفش", shoes[1], "آقا", ["تابستان", "پاییز", "بهار"], "کلاسیک و رسمی", "چرم طبیعی", "#714923", ["مردانه", "تابستان", "پاییز", "رسمی", "کلاسیک"]),
    make(2, "کمربند چرمی", belt, "اکسسوری", accessories[2], "آقا", ["چهارفصل"], "کلاسیک و رسمی", "چرم طبیعی", "#714923", ["بهارفصل", "روزمره", "رسمی", "کاری", "کلاسیک"]),
    make(3, "پولوشرت", polo, "لباس", clothes[0], "آقا", ["تابستان", "بهار"], "کژوال (روزمره)", "نخ‌پنبه", "#00e5ff", ["تابستان", "بهار", "عروسی", "روزمره", "دوستانه"]),
    make(4, "کت تک مردانه", coat, "لباس", clothes[5], "آقا", ["بهار", "پاییز"], "اسمارت‌کژوال", "پشم و بافت", "#000000", ["مردانه", "کت تک", "روزمره", "بهار", "پاییز"]),
    make(5, "کت بلیزر", coatBlue, "لباس", clothes[5], "آقا", ["بهار", "پاییز"], "کلاسیک و رسمی", "پشم و بافت", "#000000", ["مردانه", "کت تک", "کلاسیک", "کاری", "بهار"]),
    make(6, "شلوار رسمی", trousers, "شلوار", pants[2], "آقا", ["چهارفصل"], "کلاسیک و رسمی", "پشم و بافت", "#000000", ["بهارفصل", "مردانه", "رسمی", "کاری", "کلاسیک"]),
    make(7, "شلوار جین", trousers, "شلوار", pants[0], "خانوم", ["بهار", "پاییز"], "کژوال (روزمره)", "جین (دنیم)", "#00e5ff", ["زنانه", "روزمره", "جین"]),
    make(8, "پولوشرت زنانه", polo, "لباس", clothes[0], "خانوم", ["تابستان"], "اسمارت‌کژوال", "نخ‌پنبه", "#ffffff", ["زنانه", "تابستان", "روزمره"]),
    make(9, "کت بلیزر زنانه", coatBlue, "لباس", clothes[5], "خانوم", ["بهار", "پاییز"], "اولد مانی (Quiet Luxury)", "پشم و بافت", "#f3e0c7", ["زنانه", "کت تک", "کلاسیک"]),
    make(10, "کفش راحتی", shoe, "کفش", shoes[1], "خانوم", ["بهار", "تابستان"], "کژوال (روزمره)", "چرم طبیعی", "#714923", ["زنانه", "روزمره", "بهار"]),
    make(11, "کمربند ورزشی", belt, "اکسسوری", accessories[2], "خانوم", ["چهارفصل"], "ورزشی", "چرم طبیعی", "#000000", ["زنانه", "ورزشی"]),
    make(12, "شلوار کتان", trousers, "شلوار", pants[1], "آقا", ["بهار", "تابستان"], "اسمارت‌کژوال", "کتان و لینن", "#f3e0c7", ["مردانه", "کتان", "تابستان"]),
];

// repeated 3 times only to test pagination
export const buildItems = Array.from({ length: 3 }, (_, group) =>
    baseItems.map((item) => ({ ...item, id: item.id + group * baseItems.length }))
).flat();
