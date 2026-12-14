import { icons } from "../../assets/icons";
import { formatPrice } from "./format";
import "./OutfitShop.css";

function TotalRow({ icon, label, amount }) {
    return (
        <div className="flex items-center gap-3">
            <img src={icon} alt="" className="h-7 w-7 shrink-0" />
            <span className="flex-1">{label}</span>
            <span className="h-8 w-px bg-silver" />
            <strong className="min-w-28 text-center">{formatPrice(amount)}</strong>
        </div>
    );
}

export function MobileTotals({ economicTotal, luxuryTotal }) {
    return (
        <section className="shop-totals">
            <TotalRow icon={icons.coins} label="مجموع اقلام اقتصادی:" amount={economicTotal} />
            <div className="border-t border-silver/50" />
            <TotalRow icon={icons.diamond} label="مجموع اقلام لوکس و برند:" amount={luxuryTotal} />
        </section>
    );
}
