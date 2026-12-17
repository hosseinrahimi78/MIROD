import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { ItemsColumn } from "../Components/OutfitShop/ItemsColumn";
import { MobileHeader } from "../Components/OutfitShop/MobileHeader";
import { MobileItemCard } from "../Components/OutfitShop/MobileItemCard";
import { MobileTotals } from "../Components/OutfitShop/MobileTotals";
import { OptionColumn } from "../Components/OutfitShop/OptionColumn";
import { sumPrices } from "../Components/OutfitShop/format";
import { fetchStyle } from "../api/stylesApi";
import { getTransientStyle } from "../data/transientStyles";
import { loadUser, USER_CHANGE_EVENT } from "../Components/Auth/userStorage";
import { outfit as sampleOutfit } from "../data/outfitShop";
import "../Components/OutfitShop/OutfitShop.css";

function fromProduct(product) {
    const tier = (value) => value ? ({
        store: value.site || "",
        page: value.page || "",
        name: product.name,
        price: value.price,
    }) : null;

    return {
        id: product.id,
        name: product.name,
        image: product.image,
        economic: tier(product.economic),
        luxury: tier(product.luxury),
    };
}

function normalizeOutfit(data) {
    return {
        ...data,
        subtitle: data.subtitle || "انتخاب خرید متناسب با سلیقه و بودجه شما",
        includes: data.shopItems?.map((item) => item.name).join("، ") || data.items?.map((item) => item.name).filter((name) => name !== "ست کامل").join("، ") || "",
        items: (data.shopItems || data.items || []).filter((item) => item.id !== "set").map(fromProduct),
    };
}

export function OutfitShop() {
    const { id } = useParams();
    const location = useLocation();
    return <OutfitShopContent key={`${id ?? "sample"}-${location.key}`} id={id} location={location} />;
}

function OutfitShopContent({ id, location }) {
    const [state, setState] = useState(() => {
        if (id?.startsWith("smart-")) {
            const temporaryStyle = getTransientStyle(id);
            return temporaryStyle && loadUser().token
                ? { status: "ready", outfit: normalizeOutfit(temporaryStyle) }
                : { status: "error", outfit: null };
        }
        if (id) return { status: "loading", outfit: null };
        const passed = location.state?.outfit;
        return { status: "ready", outfit: passed ? normalizeOutfit(passed) : sampleOutfit };
    });

    useEffect(() => {
        if (!id || id.startsWith("smart-")) return;
        let cancelled = false;
        fetchStyle(id)
            .then((style) => {
                if (!cancelled) setState({ status: "ready", outfit: normalizeOutfit(style) });
            })
            .catch(() => {
                if (!cancelled) setState({ status: "error", outfit: null });
            });
        return () => { cancelled = true; };
    }, [id]);

    useEffect(() => {
        if (!id?.startsWith("smart-")) return;
        const handleUserChange = () => {
            if (!loadUser().token || !getTransientStyle(id)) setState({ status: "error", outfit: null });
        };
        window.addEventListener(USER_CHANGE_EVENT, handleUserChange);
        return () => window.removeEventListener(USER_CHANGE_EVENT, handleUserChange);
    }, [id]);

    if (state.status !== "ready") {
        return (
            <main dir="rtl" className="shop-page min-h-[50vh] text-center font-inter text-sm text-ashen">
                {state.status === "loading" ? "در حال دریافت اطلاعات خرید استایل..." : (
                    <>
                        <p>اطلاعات این استایل پیدا نشد یا دریافت آن با مشکل مواجه شد.</p>
                        <Link to="/trends" className="mt-4 inline-block text-brown underline">بازگشت به استایل‌ها</Link>
                    </>
                )}
            </main>
        );
    }

    const currentOutfit = state.outfit;
    const economicOptions = currentOutfit.items.map((item) => item.economic);
    const luxuryOptions = currentOutfit.items.map((item) => item.luxury);
    const economicTotal = sumPrices(economicOptions);
    const luxuryTotal = sumPrices(luxuryOptions);

    return (
        <main dir="rtl" className="shop-page">
            <div className="shop-columns">
                <OptionColumn title="گزینه های اقتصادی" options={economicOptions} total={economicTotal} />
                <ItemsColumn items={currentOutfit.items} />
                <OptionColumn title="گزینه های لوکس و برند" options={luxuryOptions} total={luxuryTotal} mirrored />
            </div>

            <div className="shop-mobile">
                <MobileHeader outfit={currentOutfit} />
                <div id="shop-items" className="flex flex-col gap-4">
                    {currentOutfit.items.map((item) => <MobileItemCard key={item.id} item={item} />)}
                </div>
                <MobileTotals economicTotal={economicTotal} luxuryTotal={luxuryTotal} />
            </div>
        </main>
    );
}
