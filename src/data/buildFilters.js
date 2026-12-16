// All the filter options of the "build your style" page.
// `field` = the key on each product that the filter is compared with (see data/buildItems.js).

export const mainOptions = ["لباس", "شلوار", "کفش", "اکسسوری"];
// Who an item is for = a gender + an age group (both can be ticked more than once, e.g. a hoodie for teens AND adults).
// The first version had "پسر / دختر" for the teenage look; that is now gender "آقا / خانوم" + age "نوجوان".
export const genderOptions = ["آقا", "خانوم"];
export const ageOptions = ["بزرگسال", "نوجوان", "کودک"]; // also used by the Trend page (data/styleProducts.js) and the backend

export const subOptions = {
    clothes: [
        "تی‌شرت و پولوشرت (آستین‌کوتاه و بلند)",
        "پیراهن مردانه/زنانه (رسمی، کژوال، چهارخانه، لینن)",
        "بلوز و شومیز",
        "بافت، پلیور و کاردیگان",
        "هودی و دورس (سویشرت)",
        "کت تک و بلیزر (رسمی و اسپرت)",
        "کت و شلوار کامل",
        "کت جین و کت چرم",
        "کاپشن و پافر",
        "بارانی و ترنچ‌کت",
        "پالتو و اورکت",
        // ---- added later (keep adding at the end: the old items are used by their number) ----
        "مانتو و روپوش",
        "تاپ، رکابی و کراپ‌تاپ",
        "لباس مجلسی، سارافون و پیراهن بلند",
        "جلیقه و وست",
        "گرمکن و ست ورزشی",
        "شنل، پانچو و کیمونو",
        "سرهمی، اورال و رامپر",
    ],
    pants: [
        "شلوار جین (دنیم)",
        "شلوار کتان (چینو)",
        "شلوار پارچه‌ای (رسمی و کلاسیک)",
        "شلوار کارگو و اسلش",
        "شلوارک و برمودا",
        "دامن و لگینگ",
        // ---- added later ----
        "شلوار گرمکن و جاگر",
        "شلوار پلازو و دمپا",
    ],
    shoes: [
        "کفش رسمی و مجلسی (آکسفورد، دربی)",
        "کفش راحتی و لوفر (کالج)",
        "اسنیکرز و کتانی روزمره",
        "بوت، نیم‌بوت و بوت چلسی",
        "صندل و دمپایی تابستانی",
        // ---- added later ----
        "کفش ورزشی و رانینگ",
        "کفش پاشنه‌دار و پمپ",
        "کفش تخت و بالرین",
    ],
    accessories: [
        "کیف (دوشی، دستی، کوله‌پشتی، کیف پول)",
        "ساعت مچی (چرمی، استیل، اسپرت)",
        "کمربند (چرمی، اسپرت)",
        "عینک آفتابی",
        "کلاه، شال‌گردن و دستکش",
        "اقلام رسمی: کراوات، پاپیون، پوشت (دستمال جیب)، دکمه سردست",
        "زیورآلات (دستبند، گردنبند، انگشتر)",
        // ---- added later ----
        "تل سر، هدبند، کش و گیره مو",
        "روسری و شال",
        "جوراب",
        "گوشواره و سنجاق سینه",
    ],
};

export const seasons = ["بهار", "تابستان", "پاییز", "زمستان", "چهارفصل"];
export const styles = [
    "کژوال (روزمره)", "اسمارت‌کژوال", "کلاسیک و رسمی", "اولد مانی (Quiet Luxury)", "استریت‌استایل", "ورزشی",
    // ---- added later ----
    "مجلسی و میهمانی", "مینیمال", "بوهو (Boho)", "کودکانه و شاد",
];
export const materials = [
    "نخ‌پنبه", "کتان و لینن", "جین (دنیم)", "پشم و بافت", "چرم طبیعی", "ابریشم",
    // ---- added later (accessories and shoes also need their own materials) ----
    "ساتن", "مخمل", "پلی‌استر و الیاف مصنوعی", "چرم مصنوعی", "فلز و استیل", "سایر",
];

// order = right to left on screen
export const colors = [
    { value: "#000000", label: "مشکی", hex: "#000000" },
    { value: "#ffffff", label: "سفید", hex: "#ffffff" },
    { value: "#f3e0c7", label: "کرم", hex: "#f3e0c7" },
    { value: "#714923", label: "قهوه‌ای", hex: "#714923" },
    { value: "#ff0000", label: "قرمز", hex: "#ff0000" },
    { value: "#f5e51b", label: "زرد", hex: "#f5e51b" },
    { value: "#00e000", label: "سبز", hex: "#00e000" },
    { value: "#00e5ff", label: "فیروزه‌ای", hex: "#00e5ff" },
    { value: "#ff1fb4", label: "صورتی", hex: "#ff1fb4" },
    { value: "#c500ff", label: "بنفش", hex: "#c500ff" },
    // ---- added later ----
    { value: "#9e9e9e", label: "خاکستری", hex: "#9e9e9e" },
    { value: "#1f2a5a", label: "سرمه‌ای", hex: "#1f2a5a" },
    { value: "#1e5bff", label: "آبی", hex: "#1e5bff" },
    { value: "#ff8a00", label: "نارنجی", hex: "#ff8a00" },
];

// One-piece garments: ONE of these is a whole outfit body (it covers the top AND the bottom), so "create style"
// needs no separate top or pants with it (a dress + shoes + accessories is a complete style).
// A skirt is NOT one-piece: it is a bottom (group شلوار) and needs a top.
export const onePieceCategories = [
    "کت و شلوار کامل",
    "لباس مجلسی، سارافون و پیراهن بلند",
    "گرمکن و ست ورزشی",
    "سرهمی، اورال و رامپر",
];

// The sub-categories grouped by their main category (used by the admin dropdown "دسته بندی کلی")
export const categoryGroups = [
    { title: "لباس", options: subOptions.clothes },
    { title: "شلوار", options: subOptions.pants },
    { title: "کفش", options: subOptions.shoes },
    { title: "اکسسوری", options: subOptions.accessories },
];

// The long checklist (accordion). Groups with the same `field` are joined with OR.
export const detailGroups = [
    { key: "clothes", title: "لباس", field: "subCategory", options: subOptions.clothes },
    { key: "pants", title: "شلوار", field: "subCategory", options: subOptions.pants },
    { key: "shoes", title: "کفش", field: "subCategory", options: subOptions.shoes },
    { key: "accessories", title: "اکسسوری", field: "subCategory", options: subOptions.accessories, strongDivider: true },
    { key: "season", title: "فصل", field: "season", options: seasons },
    { key: "style", title: "سبک و استایل", field: "style", options: styles },
    { key: "material", title: "جنس پارچه / متریال", field: "material", options: materials },
    { key: "color", title: "رنگ", field: "color", type: "colors", options: colors },
];

// The dropdowns of the filter bar.
// className uses `order` because the design lists them differently on mobile and desktop.
export const barFilters = [
    { name: "main", title: "دسته‌بندی اصلی", field: "mainCategory", options: mainOptions, allLabel: null, allowDeselect: true, className: "order-1 md:order-4" },
    { name: "gender", title: "جنسیت", field: "gender", options: genderOptions, allLabel: null, allowDeselect: true, className: "order-2 md:order-2" },
    // multi: several ages can be ticked, "همه" = no filter (the same as the age filter of the Trend page)
    { name: "age", title: "رده سنی", field: "age", options: ageOptions, multi: true, className: "order-3 md:order-3" },
    { name: "detail", title: "دسته‌بندی جزئی", className: "order-4 md:order-1" },
];

// What useListing needs: the chip filters of the bar (the ones that look at a product field)
// + one multi filter per checklist group.
export const listingFilters = [
    ...barFilters.filter((filter) => filter.field),
    ...detailGroups.map((group) => ({ name: group.key, field: group.field, multi: true })),
];
