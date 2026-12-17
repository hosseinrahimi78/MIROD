import { formatPrice, getPurchaseUrl } from "./format";
import "./OutfitShop.css";

function PriceLink({ label, option, variant }) {
    const url = getPurchaseUrl(option);
    const content = <><span>{label}</span><strong>{formatPrice(option?.price)}</strong></>;
    return url ? (
        <a href={url} target="_blank" rel="noopener noreferrer" className={`price-pill ${variant}`}>{content}</a>
    ) : (
        <div className={`price-pill ${variant} opacity-60`} aria-disabled="true">{content}</div>
    );
}

export function MobileItemCard({ item }) {
    return (
        <article className="shop-card">
            <div className="min-w-0 flex-1">
                <h2 className="font-inter text-sm font-bold text-dark-brown">{item.mobileName ?? item.name}</h2>
                <PriceLink label="اقتصادی:" option={item.economic} variant="price-outline" />
                <PriceLink label="برند:" option={item.luxury} variant="price-filled" />
            </div>
            <div className="shop-card-img">
                <img src={item.image} alt={item.name} className="h-full w-full object-contain" />
            </div>
        </article>
    );
}
