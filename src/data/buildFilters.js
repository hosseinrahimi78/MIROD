// All the filter options of the "build your style" page.
// `field` = the key on each product that the filter is compared with (see data/buildItems.js).

export const mainOptions = ["لباس", "شلوار", "کفش", "اکسسوری"];
export const genderOptions = ["آقا", "خانوم", "پسر", "دختر"]; // پسر / دختر = the teenage look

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
    ],
    pants: [
        "شلوار جین (دنیم)",
        "شلوار کتان (چینو)",
        "شلوار پارچه‌ای (رسمی و کلاسیک)",
        "شلوار کارگو و اسلش",
        "شلوارک و برمودا",
        "دامن و لگینگ",
    ],
    shoes: [
        "کفش رسمی و مجلسی (آکسفورد، دربی)",
        "کفش راحتی و لوفر (کالج)",
        "اسنیکرز و کتانی روزمره",
        "بوت، نیم‌بوت و بوت چلسی",
        "صندل و دمپایی تابستانی",
    ],
    accessories: [
        "کیف (دوشی، دستی، کوله‌پشتی، کیف پول)",
        "ساعت مچی (چرمی، استیل، اسپرت)",
        "کمربند (چرمی، اسپرت)",
        "عینک آفتابی",
        "کلاه، شال‌گردن و دستکش",
        "اقلام رسمی: کراوات، پاپیون، پوشت (دستمال جیب)، دکمه سردست",
        "زیورآلات (دستبند، گردنبند، انگشتر)",
    ],
};

export const seasons = ["بهار", "تابستان", "پاییز", "زمستان", "چهارفصل"];
export const styles = ["کژوال (روزمره)", "اسمارت‌کژوال", "کلاسیک و رسمی", "اولد مانی (Quiet Luxury)", "استریت‌استایل", "ورزشی"];
export const materials = ["نخ‌پنبه", "کتان و لینن", "جین (دنیم)", "پشم و بافت", "چرم طبیعی", "ابریشم"];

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

// The three dropdowns of the filter bar.
// className uses `order` because the design lists them differently on mobile and desktop.
export const barFilters = [
    { name: "main", title: "دسته‌بندی اصلی", field: "mainCategory", options: mainOptions, allLabel: null, allowDeselect: true, className: "order-1 md:order-3" },
    { name: "gender", title: "جنسیت", field: "gender", options: genderOptions, allLabel: null, allowDeselect: true, className: "order-2" },
    { name: "detail", title: "دسته‌بندی جزئی", className: "order-3 md:order-1" },
];

// What useListing needs: the two chip filters + one multi filter per checklist group.
export const listingFilters = [
    barFilters[0],
    barFilters[1],
    ...detailGroups.map((group) => ({ name: group.key, field: group.field, multi: true })),
];
