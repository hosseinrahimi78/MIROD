import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { AiProfileGate } from "../Components/Auth/AiProfileGate";
import { PhotoUpload } from "../Components/SmartSuggest/PhotoUpload";
import { loadUser } from "../Components/Auth/userStorage";
import { getTransientStyles, setTransientStyles } from "../data/transientStyles";
import { requestSmartSuggestions } from "../api/smartSuggestApi";
import { icons } from "../assets/icons";
import "../Components/SmartSuggest/SmartSuggest.css";

const API = import.meta.env.VITE_API_URL ?? "";

function SmartSuggestContent() {
    const navigate = useNavigate();
    const [photo, setPhoto] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const hasSuggestions = getTransientStyles().length > 0;

    const handleSuggest = async () => {
        if (!photo?.file) {
            setError("لطفاً ابتدا عکس یک آیتم از استایل خود را انتخاب کنید.");
            return;
        }
        if (photo.file.size > 5 * 1024 * 1024) {
            setError("حجم عکس باید کمتر از ۵ مگابایت باشد.");
            return;
        }
        const sessionToken = loadUser().token;
        setLoading(true);
        setError("");
        try {
            const result = await requestSmartSuggestions(photo.file);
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
            navigate(`/outfit/${styles[0].id}`);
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

                <PhotoUpload photo={photo} onChange={(next) => { setPhoto(next); setError(""); }} onError={setError} />

                {error && <p role="alert" className="suggest-error">{error}</p>}
                {loading && (
                    <p className="suggest-loading" role="status">
                        هوش مصنوعی در حال بررسی آیتم عکس و ساخت استایل‌های متناسب با پروفایل شماست. ممکن است کمی زمان ببرد.
                    </p>
                )}

                <div className="suggest-actions">
                    <button type="button" className="suggest-primary" onClick={handleSuggest} disabled={loading}>
                        <img src={icons.starWhite} alt="" className="h-5 w-5" />
                        {loading ? "در حال ساخت پیشنهادها..." : "پیشنهاد بهترین استایل"}
                    </button>
                    {hasSuggestions ? (
                        <Link to="/smart/suggestions" className="suggest-secondary">
                            مشاهده تمامی استایل‌های پیشنهادی
                            <img src={icons.nextBrown} alt="" className="h-5 w-5 scale-x-[-1]" />
                        </Link>
                    ) : (
                        <button type="button" className="suggest-secondary" disabled>
                            مشاهده تمامی استایل‌های پیشنهادی
                            <img src={icons.nextBrown} alt="" className="h-5 w-5 scale-x-[-1]" />
                        </button>
                    )}
                </div>
            </section>
        </main>
    );
}

export function SmartSuggest() {
    return <AiProfileGate><SmartSuggestContent /></AiProfileGate>;
}
