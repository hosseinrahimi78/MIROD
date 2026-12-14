import { ItemsColumn } from "../Components/OutfitShop/ItemsColumn";
import { MobileHeader } from "../Components/OutfitShop/MobileHeader";
import { MobileItemCard } from "../Components/OutfitShop/MobileItemCard";
import { MobileTotals } from "../Components/OutfitShop/MobileTotals";
import { OptionColumn } from "../Components/OutfitShop/OptionColumn";
import { icons } from "../assets/icons";
import { sumPrices } from "../Components/OutfitShop/format";
import { outfit } from "../data/outfitShop";
import "../Components/OutfitShop/OutfitShop.css";

export function OutfitShop() {
    const economicOptions = outfit.items.map((item) => item.economic);
    const luxuryOptions = outfit.items.map((item) => item.luxury);

    // totals are calculated from the items, never typed by hand
    const economicTotal = sumPrices(economicOptions);
    const luxuryTotal = sumPrices(luxuryOptions);

    return (
        <main dir="rtl" className="shop-page">
            {/* Desktop: three columns (economic | items | luxury) */}
            <div className="shop-columns">
                <OptionColumn
                    title="گزینه های اقتصادی"
                    icon={icons.coins}
                    options={economicOptions}
                    total={economicTotal}
                />
                <ItemsColumn items={outfit.items} />
                <OptionColumn
                    title="گزینه های لوکس و برند"
                    icon={icons.diamond}
                    options={luxuryOptions}
                    total={luxuryTotal}
                    mirrored
                />
            </div>

            {/* Mobile: a completely different layout built from the same data */}
            <div className="shop-mobile">
                <MobileHeader outfit={outfit} />

                <div id="shop-items" className="flex flex-col gap-4">
                    {outfit.items.map((item) => (
                        <MobileItemCard key={item.id} item={item} />
                    ))}
                </div>

                <MobileTotals economicTotal={economicTotal} luxuryTotal={luxuryTotal} />
            </div>
        </main>
    );
}
