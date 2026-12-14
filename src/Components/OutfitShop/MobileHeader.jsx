import { icons } from "../../assets/icons";
import "./OutfitShop.css";

export function MobileHeader({ outfit }) {
    return (
        <section className="mobile-header">
            <div className="min-w-0 flex-1">
                <h1 className="font-inter text-base font-bold text-dark-brown">
                    خرید استایل {outfit.name}
                </h1>
                <p className="mt-1 font-inter text-[11px] text-ashen">{outfit.subtitle}</p>
                <p className="mt-2 font-inter text-[11px] leading-5 text-dark-brown">
                    <strong>این ست شامل:</strong> {outfit.includes}
                </p>

                {/* jumps down to the list of items */}
                <a href="#shop-items" className="mobile-header-link">
                    <img src={icons.chevronBlack} alt="" className="h-3 w-3 -rotate-90" />
                    اجرای استایل و گزینه های خرید
                </a>
            </div>

            <img
                src={outfit.image}
                alt=""
                className="h-32 w-24 shrink-0 rounded-lg object-cover object-top"
            />
        </section>
    );
}
