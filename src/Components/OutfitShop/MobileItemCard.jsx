import { formatPrice } from "./format";
import "./OutfitShop.css";

function PriceLink({ label, option, variant }) {
    return (
        <a
            href={`https://${option.store}`}
            target="_blank"
            rel="noopener noreferrer"
            className={`price-pill ${variant}`}
        >
            <span>{label}</span>
            <strong>{formatPrice(option.price)}</strong>
        </a>
    );
}

export function MobileItemCard({ item }) {
    return (
        <article className="shop-card">
            <div className="min-w-0 flex-1">
                <h2 className="font-inter text-sm font-bold text-dark-brown">
                    {item.mobileName ?? item.name}
                </h2>
                <PriceLink label="اقتصادی:" option={item.economic} variant="price-outline" />
                <PriceLink label="برند:" option={item.luxury} variant="price-filled" />
            </div>

            <div className="shop-card-img">
                <img src={item.image} alt={item.name} className="h-full w-full object-contain" />
            </div>
        </article>
    );
}
