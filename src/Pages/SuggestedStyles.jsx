import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { Pagination } from "../Components/Listing/Pagination";
import { ProductGrid } from "../Components/Listing/ProductGrid";
import { useListing } from "../Components/Listing/useListing";
import { getTransientStyles } from "../data/transientStyles";
import { AiProfileGate } from "../Components/Auth/AiProfileGate";
import { loadUser, USER_CHANGE_EVENT } from "../Components/Auth/userStorage";
import "../Components/Listing/Listing.css";

function SuggestedStylesContent() {
    const [items, setItems] = useState(() => getTransientStyles());
    useEffect(() => {
        const handleUserChange = () => {
            if (!loadUser().token || getTransientStyles().length === 0) setItems([]);
        };
        window.addEventListener(USER_CHANGE_EVENT, handleUserChange);
        return () => window.removeEventListener(USER_CHANGE_EVENT, handleUserChange);
    }, []);
    const listing = useListing(items, [], 10);
    const itemName = useMemo(() => items[0]?.userItem?.name || "آیتم انتخابی شما", [items]);

    if (items.length === 0) {
        return (
            <main dir="rtl" className="listing-page">
                <p className="listing-empty">پیشنهاد موقتی‌ای برای نمایش وجود ندارد. ممکن است صفحه را تازه‌سازی کرده یا از حساب خارج شده باشید.</p>
                <div className="text-center"><Link to="/smart" className="inline-flex rounded-full bg-brown px-6 py-3 text-sm text-white">بازگشت به پیشنهاد هوشمند</Link></div>
            </main>
        );
    }

    return (
        <main dir="rtl" className="listing-page">
            <header className="mx-auto max-w-[1500px]">
                <h1 className="font-titr text-lg text-dark-brown md:text-2xl">استایل‌های پیشنهادی برای شما</h1>
                <p className="mt-2 text-xs text-ashen md:text-sm">این ترکیب‌ها بر اساس «{itemName}» و محصولات موجود در سایت ساخته شده‌اند.</p>
            </header>
            <ProductGrid
                products={listing.visible}
                favorites={listing.favorites}
                onToggleFavorite={listing.toggleFavorite}
                getHref={(product) => product.href}
                emptyText="استایل پیشنهادی‌ای پیدا نشد."
            />
            {listing.totalPages > 1 && (
                <Pagination currentPage={listing.currentPage} totalPages={listing.totalPages} onGoTo={listing.goTo} />
            )}
            <div className="mt-8 text-center">
                <Link to="/smart" className="inline-flex rounded-full border border-brown px-6 py-3 text-sm text-brown">ارسال آیتم جدید</Link>
            </div>
        </main>
    );
}

export function SuggestedStyles() {
    return <AiProfileGate><SuggestedStylesContent /></AiProfileGate>;
}
