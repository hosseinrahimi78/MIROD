import { useState } from "react";
import { discardStyle, generateStyle, isStyleGone, keepStyle } from "../../api/adminApi";
import { ageOptions, styleFilters } from "../../data/styleProducts";
import { SelectField } from "../Auth/Fields";
import { ImageBox } from "./ImageBox";
import { icons } from "../../assets/icons";
import "./Admin.css";

const AUTO = "خودکار";
// the options come from the filters of the Trend page, so the two always match
const optionsOf = (name) => styleFilters.find((filter) => filter.name === name).options;
const hintFields = [
    { name: "category", label: "جنسیت", options: optionsOf("gender") }, // مردانه / زنانه
    { name: "age", label: "رده سنی", options: ageOptions }, // بزرگسال / نوجوان / کودک
    { name: "season", label: "فصل", options: optionsOf("season") },
    { name: "occasion", label: "مناسبت", options: optionsOf("occasion") },
];
const KIDS_AGES = ["کودک", "نوجوان"];

// "ساخت استایل" -> the backend picks products from the database, the AI makes the picture and the texts
// -> the picture and the texts appear here -> "ثبت استایل" puts it on the Trend page, "حذف استایل" throws it away.
// onKept: called after a style was put on the Trend page (the list of styles reloads).
export function StyleBuilderCard({ onKept }) {
    const [hints, setHints] = useState({ category: "", age: "", season: "", occasion: "" }); // "" = automatic
    const [style, setStyle] = useState(null); // the style that was made and waits for a decision
    const [building, setBuilding] = useState(false);
    const [busy, setBusy] = useState(false); // sending or deleting
    const [status, setStatus] = useState({ text: "", failed: false });

    const fail = (error) => setStatus({ text: error.message, failed: true });

    const handleBuild = async () => {
        setBuilding(true);
        setStatus({ text: "", failed: false });
        try {
            // a style that was never kept is thrown away when a new one is requested
            if (style) {
                try {
                    await discardStyle(style.id);
                } catch (error) {
                    if (!isStyleGone(error)) throw error; // already deleted = nothing to do
                }
            }
            setStyle(null);
            setStyle(await generateStyle(hints));
        } catch (error) {
            fail(error);
        } finally {
            setBuilding(false);
        }
    };

    const NO_STYLE = "ابتدا با «ساخت استایل» یک استایل بسازید.";

    const handleSend = async () => {
        if (!style) return setStatus({ text: NO_STYLE, failed: true });
        setBusy(true);
        try {
            await keepStyle(style.id);
            setStyle(null);
            setStatus({ text: "استایل با موفقیت ثبت شد.", failed: false });
            onKept?.();
        } catch (error) {
            if (isStyleGone(error)) setStyle(null); // it does not exist any more, so there is nothing left to send
            fail(error);
        } finally {
            setBusy(false);
        }
    };

    const handleDelete = async () => {
        if (!style) return setStatus({ text: NO_STYLE, failed: true });
        setBusy(true);
        try {
            try {
                await discardStyle(style.id);
            } catch (error) {
                if (!isStyleGone(error)) throw error; // already deleted = the goal is reached
            }
            setStyle(null);
            setStatus({ text: "", failed: false });
        } catch (error) {
            fail(error);
        } finally {
            setBusy(false);
        }
    };

    return (
        <section className="admin-card admin-card-style">
            <div className="style-top">
                <div className="style-side">
                    <h2 className="admin-card-title">
                        <img src={icons.gallery} alt="" className="admin-card-icon" />
                        ساخت یک استایل کامل
                    </h2>

                    <div className="style-panel">
                        <p>
                            با «ساخت استایل» استایلی را به مجموعه خود اضافه کنید و با استفاده از فیلتر های زیر یک استایل با توجه به نیاز های خود تعریف و شخصی سازی کنید.
                        </p>
                        <div className="grid w-full grid-cols-2 gap-x-6 gap-y-4 md:gap-x-10">
                            {hintFields.map((field) => (
                                <SelectField
                                    key={field.name}
                                    label={field.label}
                                    value={hints[field.name]}
                                    placeholder={AUTO}
                                    options={[AUTO, ...field.options]}
                                    onChange={(value) => setHints((current) => ({ ...current, [field.name]: value === AUTO ? "" : value }))}
                                />
                            ))}
                        </div>
                        {KIDS_AGES.includes(hints.age) && (
                            <span className="text-[13px] text-brown">
                                برای {hints.age}: «مردانه» یعنی پسرانه و «زنانه» یعنی دخترانه.
                            </span>
                        )}
                        <button type="button" className="style-build" disabled={building || busy} onClick={handleBuild}>
                            {building ? "در حال ساخت... (تا چند دقیقه)" : "ساخت استایل"}
                        </button>
                    </div>

                    {style && (
                        <div className="style-result">
                            <h3 className="text-[16px] font-bold text-black">{style.name}</h3>
                            <p>{style.summary}</p>
                            <p className="mt-2">
                                {[style.category, style.age, style.season, style.occasion, style.fit].filter(Boolean).join(" | ")}
                            </p>
                            <p>محصولات: {style.items.map((item) => item.name).join("، ")}</p>
                            {style.propertiesBy === "rules" && (
                                <p className="mt-2 text-amber-700">متن این استایل را هوش مصنوعی ننوشت و از اطلاعات محصولات ساخته شد.</p>
                            )}
                        </div>
                    )}
                </div>

                <div className="item-image">
                    <ImageBox photo={style ? { url: style.imageUrl } : null} icon={icons.imageSparkleGray} label="عکس خالی ست" />
                </div>
            </div>

            <div className="style-actions">
                <button type="button" className="admin-btn-dark" disabled={busy || building} onClick={handleSend}>
                    {busy ? "لطفاً صبر کنید..." : "ثبت استایل"}
                </button>
                <button type="button" className="admin-btn-outline" disabled={busy || building} onClick={handleDelete}>
                    حذف استایل
                </button>
            </div>
            {status.text && (
                <p role={status.failed ? "alert" : "status"} className={`admin-status ${status.failed ? "admin-status-error" : ""}`}>
                    {status.text}
                </p>
            )}
        </section>
    );
}
