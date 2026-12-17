import { OptionRow } from "./OptionRow";
import { icons } from "../../assets/icons";
import { formatPrice } from "./format";
import "./OutfitShop.css";

export function OptionColumn({ title, options, total, mirrored = false }) {
    const icon = title.includes("اقتصادی") ? icons.coins : icons.diamond;
    return (
        <div>
            <div className="option-card">
                <div className="shop-head">
                    <img src={icon} alt="" className="h-7 w-7" />
                    <h2 className="shop-head-title">{title}</h2>
                </div>
                <div className="px-4">
                    {options.map((option, index) => (
                        <div key={`${option?.store || option?.site || "missing"}-${index}`} className="shop-slot">
                            <OptionRow option={option} mirrored={mirrored} />
                        </div>
                    ))}
                    {options.length === 0 && <p className="py-8 text-center text-sm text-ashen">برای این استایل قلمی ثبت نشده است.</p>}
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
