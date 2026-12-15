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

// "درخواست ساخت" -> the backend picks products from the database, the AI makes the picture and the texts
// -> the picture and the texts appear here -> "ارسال استایل" puts it on the Trend page, "حذف استایل" throws it away.
export function StyleBuilderCard() {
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

    const handleSend = async () => {
        setBusy(true);
        try {
            await keepStyle(style.id);
            setStyle(null);
            setStatus({ text: "استایل با موفقیت ارسال شد.", failed: false });
        } catch (error) {
            if (isStyleGone(error)) setStyle(null); // it does not exist any more, so there is nothing left to send
            fail(error);
        } finally {
            setBusy(false);
        }
    };

    const handleDelete = async () => {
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
        <section className="admin-card mx-auto w-full max-w-2xl">
            <h2 className="admin-card-title">
                <img src={icons.gallery} alt="" className="h-8 w-8" />
                ساخت یک استایل کامل
            </h2>

            <div className="mt-5 flex flex-col gap-5 md:flex-row">
                <div className="flex min-w-0 flex-1 flex-col gap-4">
                    <div className="upload-panel">
                        <span>محصولات را از پایگاه داده انتخاب می‌کنیم؛ هر مورد را نخواستید روی «خودکار» بگذارید.</span>
                        <div className="grid w-full grid-cols-2 gap-2 text-start">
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
                            <span className="text-[11px] text-brown">
                                برای {hints.age}: «مردانه» یعنی پسرانه و «زنانه» یعنی دخترانه.
                            </span>
                        )}
                        <button type="button" className="admin-btn-dark !w-auto !px-6 !py-2 !text-xs" disabled={building || busy} onClick={handleBuild}>
                            {building ? "در حال ساخت... (تا چند دقیقه)" : "درخواست ساخت"}
                        </button>
                    </div>

                    {style && (
                        <div className="rounded-xl border border-silver/40 bg-cream-light p-4 font-inter text-xs leading-6 text-ashen">
                            <h3 className="text-sm font-bold">{style.name}</h3>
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

                    <button type="button" className="admin-btn-dark" disabled={!style || busy || building} onClick={handleSend}>
                        {busy ? "لطفاً صبر کنید..." : "ارسال استایل"}
                    </button>
                    <button type="button" className="admin-btn-outline" disabled={!style || busy || building} onClick={handleDelete}>
                        حذف استایل
                    </button>
                    {status.text && (
                        <p role={status.failed ? "alert" : "status"} className={`admin-status ${status.failed ? "admin-status-error" : ""}`}>
                            {status.text}
                        </p>
                    )}
                </div>

                <div className="image-slot">
                    <ImageBox photo={style ? { url: style.imageUrl } : null} icon={icons.imageSparkle} label="عکس خالی ست" />
                </div>
            </div>
        </section>
    );
}
