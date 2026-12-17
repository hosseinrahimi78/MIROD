import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { loadUser, USER_CHANGE_EVENT } from "../Components/Auth/userStorage";
import { getTransientStyle } from "../data/transientStyles";
import { isAdminPhone } from "../Config/admin";
import { Link, useParams } from "react-router";
import { fetchStyle } from "../api/stylesApi";
import "../General.css";
import setpic from "../assets/images/trends/trend5.png";
import hangerIconWhite from "../assets/icons/nav/hanger-white.png";
import nextIcon from "../assets/icons/arrows/next-brown.png";
import nextIconWhite from "../assets/icons/arrows/next-white.png";
import shoppingBagIcon from "../assets/icons/shop/shopping-bag.png";
import chevronIcon from "../assets/icons/arrows/chevron-black.png";
import coat from "../assets/images/items/coat.png";
import shirt from "../assets/images/items/shirt.png";
import belt from "../assets/images/items/belt.png";
import pants from "../assets/images/items/pants.png";
import shoe from "../assets/images/items/shoe.png";
import watch from "../assets/images/items/watch.png";
const outfitItems = [
    { id: 1, name: "ست کامل", image: setpic },
    { id: 2, name: "کت تک", image: coat },
    { id: 3, name: "پیراهن", image: shirt },
    { id: 4, name: "کمربند", image: belt },
    { id: 5, name: "شلوار کتان", image: pants },
    { id: 6, name: "کفش لوفر", image: shoe },
    { id: 7, name: "ساعت مچی", image: watch },
];

// What the page shows for /outfit (no style chosen): the sample content.
const sampleOutfit = {
    image: setpic,
    fit: "contain", // the sample picture is tall: show all of it
    name: "استایل اسمارت کژوال مردانه",
    summary: "ست کلاسیک مدرن مردانه؛ تلفیق بی‌نظیر بلیزر سرمه‌ای و اکسسوری‌های چرمی لوکس.",
    description: "این استایل و ترکیب هوشمندانه، انتخاب ایده‌آل مردانی است که می‌خواهند در قرارهای رسمی، محیط‌های کاری مدرن و دورهمی‌های نیمه‌رسمی، استایلی آراسته، مطمئن و متمایز داشته باشند. بلیزر سرمه‌ای خوش‌دوخت در ترکیب با پیراهن سفید کلاسیک و شلوار کتان کرم، تعادل بی‌نظیری میان راحتی و رسمی بودن ایجاد می‌کند. تکمیل‌کننده این ست، کمربند و کفش لوفر چرمی قهوه‌ای‌رنگ با جزئیات دقیق هستند که هماهنگی رنگی فوق‌العاده‌ای به ظاهر شما می‌بخشند. با «استایل دیزاینر»، این ست کامل را می‌توانید با یک کلیک و در دو نسخه اقتصادی یا پرمیوم متناسب با سلیقه و بودجه خود تهیه کنید.",
    tags: ["روزمره", "بهار", "پاییز", "کاری"],
    items: outfitItems,
};

// /outfit/12 shows the style with id 12 from the backend (name, texts, tags and the products it is made of).
export function OutfitDetail() {
    const { id } = useParams();
    // key: another style = the page starts again
    return <OutfitContent key={id ?? "sample"} id={id} />;
}

function OutfitContent({ id }) {
    const navigate = useNavigate();
    const [isFavorite, setIsFavorite] = useState(false);
    const [state, setState] = useState(() => {
        if (!id) return { status: "ready", outfit: sampleOutfit };
        const temporaryStyle = getTransientStyle(id);
        if (temporaryStyle && loadUser().token) return { status: "ready", outfit: temporaryStyle };
        return { status: id.startsWith("smart-") ? "error" : "loading" };
    });

    useEffect(() => {
        if (!id || getTransientStyle(id) || id.startsWith("smart-")) return;
        let cancelled = false;
        fetchStyle(id)
            .then((outfit) => !cancelled && setState({ status: "ready", outfit }))
            .catch(() => !cancelled && setState({ status: "error" }));
        return () => { cancelled = true; };
    }, [id]);

    useEffect(() => {
        if (!id?.startsWith("smart-")) return;
        const handleUserChange = () => {
            if (!loadUser().token || !getTransientStyle(id)) setState({ status: "error" });
        };
        window.addEventListener(USER_CHANGE_EVENT, handleUserChange);
        return () => window.removeEventListener(USER_CHANGE_EVENT, handleUserChange);
    }, [id]);

    if (state.status !== "ready") {
        return (
            <main dir="rtl" className="bg-cream-light px-4 py-24 text-center font-inter text-sm text-ashen">
                {state.status === "loading" ? (
                    "در حال بارگذاری..."
                ) : (
                    <>
                        <p>این استایل پیدا نشد.</p>
                        <Link to="/trends" className="mt-4 inline-block text-brown underline">بازگشت به استایل‌ها</Link>
                    </>
                )}
            </main>
        );
    }
    const { outfit } = state;
    const isTemporaryStyle = Boolean(id?.startsWith("smart-"));

    return (
        <main
            dir="rtl"
            className="grid grid-cols-1 md:grid-cols-[0.85fr_1fr_0.85fr] md:grid-rows-[395px] md:[direction:ltr] gap-5 md:gap-6 px-4 py-12 md:px-12 bg-cream-light"
        >
            <div className="relative w-full overflow-hidden rounded-xl border border-brown bg-cream md:h-full md:max-w-85 md:justify-self-center">
                <img
                    src={outfit.image}
                    alt="Outfit"
                    className={`block h-auto w-full md:h-full ${outfit.fit === "cover" ? "md:object-cover object-center" : "object-contain"}`}
                />
                <button
                    onClick={() => setIsFavorite(!isFavorite)}
                    className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/60 flex items-center justify-center hover:bg-white/90 transition"
                    aria-label="Add to favorites"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        className="w-6 h-6"
                        fill={isFavorite ? "#ff0000" : "none"}
                        stroke={isFavorite ? "#ff0000" : "#666666"}
                        strokeWidth="1.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
                    </svg>
                </button>
            </div>
            <div
                dir="rtl"
                className="flex flex-col gap-3 min-w-0 md:h-98.75">
                <h2 className="font-inter font-bold text-xl">
                    {outfit.name}
                </h2>
                <p className="font-inter text-ashen text-sm">
                    {outfit.summary}
                </p>
                <p className="font-nazanin text-ashen text-sm leading-relaxed whitespace-pre-line min-h-0 overflow-y-auto scrollbar-none [&::-webkit-scrollbar]:hidden">
                    {outfit.description}
                </p>
                <ul className="flex flex-wrap gap-2 text-xs">
                    {outfit.tags.map((tag) => (
                        <li key={tag} className="text-brown bg-cream p-2 px-3 rounded-xl">
                            {tag}
                        </li>
                    ))}
                </ul>
                <button onClick={() => {
                    const user = loadUser();
                    if (!user.phone) { navigate("/login", { state: { next: window.location.pathname } }); return; }
                    if (!isAdminPhone(user.phone) && !user.smartPhoto) {
                        navigate("/profile", { state: { notice: "برای استفاده از پرو مجازی، ابتدا تصویر تمام‌قد خود را در بخش «تصویر هوشمند پرو» ذخیره کنید." } });
                        return;
                    }
                    window.alert("تصویر شما ثبت شده است. اتصال نهایی پرو مجازی به سرویس هوش مصنوعی در مرحله بعد انجام می‌شود.");
                }} className="flex w-full bg-brown justify-center items-center rounded-xl gap-2 py-3 text-white hover:cursor-pointer font-inter text-sm mt-auto">
                    <img
                        src={hangerIconWhite}
                        className="h-7 w-7"
                        alt=""
                    />
                    پوشیدن مجازی استایل
                    <img
                        src={nextIconWhite}
                        className="scale-x-[-1] h-7 w-7"
                        alt=""
                    />
                </button>

                <Link
                    to={id ? `/shop/${id}` : "/shop"}
                    state={!id ? { outfit } : undefined}
                    className="flex w-full border border-brown justify-center items-center rounded-xl gap-2 py-3 text-brown hover:cursor-pointer font-inter text-sm"
                >
                    <img
                        src={shoppingBagIcon}
                        className="h-7 w-7"
                        alt=""
                    />
                    خرید استایل
                    <img
                        src={nextIcon}
                        className="scale-x-[-1] h-7 w-7"
                        alt=""
                    />
                </Link>
                {isTemporaryStyle && (
                    <Link to="/smart/suggestions" className="flex w-full justify-center rounded-xl border border-brown/40 py-2.5 text-xs text-brown hover:bg-cream">
                        مشاهده تمام استایل‌های پیشنهادی
                    </Link>
                )}
            </div>
            <div
                dir="rtl"
                className="flex flex-col rounded-xl border border-brown p-3 font-inter bg-cream gap-2 md:h-98.75 overflow-y-auto min-w-0 scrollbar-none [&::-webkit-scrollbar]:hidden">
                <h2 className="text-brown font-cookie text-xl mb-1 shrink-0">
                    اقلام این استایل
                </h2>
                {outfit.items.map((item) => (
                    <div
                        key={item.id}
                        className="flex justify-between items-center p-1.5 bg-cream-light rounded-xl min-h-16 shrink-0 hover:cursor-pointer"
                    >
                        <div className="flex items-center min-w-0">
                            <img
                                src={chevronIcon}
                                alt=""
                                className="h-4 w-4 scale-x-[-1] shrink-0"
                            />
                            <p className="font-inter text-sm">
                                {item.name}
                            </p>
                        </div>
                        <div className="w-12 h-14 rounded-lg overflow-hidden flex items-center justify-center shrink-0 bg-[#e9e5dc]">
                            <img
                                src={item.image}
                                alt={item.name}
                                className={`w-full h-full ${item.fit === "cover" ? "object-cover object-center" : "object-contain"}`}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </main >
    );
}