import { icons } from "../../assets/icons";
import { formatPrice, getPurchaseUrl } from "./format";
import "./OutfitShop.css";

export function OptionRow({ option, mirrored = false }) {
    const url = getPurchaseUrl(option);
    if (!option || !url) {
        return (
            <div dir={mirrored ? "ltr" : "rtl"} className="option-row opacity-60 cursor-not-allowed">
                <span>لینک خرید ثبت نشده</span>
                <span className="text-xs">—</span>
                <span>{formatPrice(option?.price)}</span>
            </div>
        );
    }

    return (
        <a href={url} target="_blank" rel="noopener noreferrer" dir={mirrored ? "ltr" : "rtl"} className="option-row">
            <span className="flex min-w-0 items-center gap-2">
                <img src={icons.store} alt="" className="h-6 w-6 shrink-0" />
                <span className="truncate">{option.store || new URL(url).hostname}</span>
            </span>
            <span dir="rtl" className="truncate">{option.name}</span>
            <span className="flex shrink-0 items-center gap-2">
                <span dir="rtl">{formatPrice(option.price)}</span>
                <img src={icons.chevronBlack} alt="" className={`h-4 w-4 ${mirrored ? "scale-x-[-1]" : ""}`} />
            </span>
        </a>
    );
}
