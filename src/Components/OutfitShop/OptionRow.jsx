import { icons } from "../../assets/icons";
import { formatPrice } from "./format";
import "./OutfitShop.css";

/*
  One pill: [shop icon + domain]  product name  [price + chevron]
  mirrored = the luxury column in the design is the mirror image of the economic one
             (shop icon on the left, chevron on the right).
*/
export function OptionRow({ option, mirrored = false }) {
    return (
        <a
            href={`https://${option.store}`}
            target="_blank"
            rel="noopener noreferrer"
            // LTR row = children are laid out left to right in the order written below
            dir={mirrored ? "ltr" : "rtl"}
            className="option-row"
        >
            <span className="flex items-center gap-2">
                <img src={icons.store} alt="" className="h-6 w-6" />
                {option.store}
            </span>

            <span dir="rtl">{option.name}</span>

            <span className="flex items-center gap-2">
                <span dir="rtl">{formatPrice(option.price)}</span>
                <img
                    src={icons.chevronBlack}
                    alt=""
                    className={`h-4 w-4 ${mirrored ? "scale-x-[-1]" : ""}`}
                />
            </span>
        </a>
    );
}
