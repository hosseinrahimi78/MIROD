import { OptionRow } from "./OptionRow";
import { icons } from "../../assets/icons";
import { formatPrice } from "./format";
import "./OutfitShop.css";

/*
  A whole column (economic or luxury): title, one row per item, and the total underneath.
  options: one option per item, in the same order as the items column.
*/
export function OptionColumn({ title, icon, options, total, mirrored = false }) {
    return (
        <div>
            <div className="option-card">
                <div className="shop-head">
                    <img src={icon} alt="" className="h-7 w-7" />
                    <h2 className="shop-head-title">{title}</h2>
                </div>

                <div className="px-4">
                    {options.map((option) => (
                        <div key={`${option.store}-${option.name}`} className="shop-slot">
                            <OptionRow option={option} mirrored={mirrored} />
                        </div>
                    ))}
                </div>
            </div>

            <div className="option-total">
                <img src={icons.bag} alt="" className="h-6 w-6" />
                <span>جمع کل:</span>
                <strong className="text-base">{formatPrice(total)}</strong>
            </div>
        </div>
    );
}
