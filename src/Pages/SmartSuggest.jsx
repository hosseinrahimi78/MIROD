import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { AiProfileGate } from "../Components/Auth/AiProfileGate";
import { PhotoUpload } from "../Components/SmartSuggest/PhotoUpload";
import { loadUser } from "../Components/Auth/userStorage";
import { setTransientStyles } from "../data/transientStyles";
import { requestSmartSuggestions } from "../api/smartSuggestApi";
import { icons } from "../assets/icons";
import "../Components/SmartSuggest/SmartSuggest.css";

const API = import.meta.env.VITE_API_URL ?? "";

function SmartSuggestContent() {
    const navigate = useNavigate();
    const [photo, setPhoto] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Every fresh visit to this page starts a new temporary suggestion session.
    // Do not clear on unmount: the generated styles must remain available while
    // the user visits their detail/list pages.
    useEffect(() => {
        setTransientStyles([]);
    }, []);

    const handleSuggest = async (destination = "best") => {
        if (!photo?.file) {
            setError("لطفاً ابتدا عکس یک آیتم از استایل خود را انتخاب کنید.");
            return;
        }
        if (photo.file.size > 5 * 1024 * 1024) {
            setError("حجم عکس باید کمتر از ۵ مگابایت باشد.");
            return;
        }
        const sessionToken = loadUser().token;
        // A new generation attempt invalidates any older recommendation batch.
        setTransientStyles([]);
        setLoading(true);
        setError("");
        try {
            const result = await requestSmartSuggestions(photo.file, destination);
            if (!sessionToken || loadUser().token !== sessionToken) {
                throw new Error("نشست کاربری شما پایان یافته است؛ دوباره وارد حساب شوید.");
            }
            const styles = result.styles.map((style) => {
                const siteItems = style.shopItems.map((item) => ({
                    ...item,
                    image: item.image?.startsWith("http") ? item.image : `${API}${item.image}`,
                }));
                const userItem = {
                    ...style.userItem,
                    image: photo.url,
                    isUserItem: true,
                };
                return {
                    ...style,
                    fit: "cover",
                    image: style.image,
                    subtitle: (style.tags || []).map((tag) => `#${tag}`).join(" "),
                    userItem,
                    items: [userItem, ...siteItems],
                    shopItems: siteItems,
                    href: `/outfit/${style.id}`,
                };
            });
            setTransientStyles(styles);
            navigate(destination === "all" ? "/smart/suggestions" : `/outfit/${styles[0].id}`);
        } catch (requestError) {
            setError(requestError.message || "ساخت پیشنهادهای هوشمند انجام نشد؛ دوباره تلاش کنید.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main dir="rtl" className="bg-cream px-4 py-6 md:px-12 md:py-10">
            <section className="suggest-card">
                <h1 className="suggest-title">پیشنهاد هوشمند استایل با هوش‌مصنوعی</h1>
                <p className="suggest-subtitle">
                    عکس یک لباس، شلوار، کفش یا اکسسوری را ارسال کنید تا هوش‌مصنوعی با استفاده از همان آیتم و محصولات سایت، چند استایل هماهنگ برای شما بسازد.
                </p>

                <PhotoUpload photo={photo} onChange={(next) => {
                    // Changing the source item means the previous suggestions no longer apply.
                    setTransientStyles([]);
                    setPhoto(next);
                    setError("");
                }} onError={setError} />

                {error && <p role="alert" className="suggest-error">{error}</p>}
                {loading && (
                    <p className="suggest-loading" role="status">
                        هوش مصنوعی در حال بررسی آیتم عکس و ساخت پیشنهادهای متناسب با پروفایل شماست. ممکن است کمی زمان ببرد.
                    </p>
                )}

                <div className="suggest-actions">
                    <button type="button" className="suggest-primary" onClick={() => handleSuggest("best")} disabled={loading}>
                        <img src={icons.starWhite} alt="" className="h-5 w-5" />
                        {loading ? "در حال ساخت پیشنهاد..." : "پیشنهاد بهترین استایل"}
                    </button>
                    <button
                        type="button"
                        className="suggest-secondary"
                        onClick={() => handleSuggest("all")}
                        disabled={loading || !photo?.file}
                    >
                        مشاهده تمامی استایل‌های پیشنهادی
                        <img src={icons.nextBrown} alt="" className="h-5 w-5 scale-x-[-1]" />
                    </button>
                </div>
            </section>
        </main>
    );
}

export function SmartSuggest() {
    return <AiProfileGate><SmartSuggestContent /></AiProfileGate>;
}
