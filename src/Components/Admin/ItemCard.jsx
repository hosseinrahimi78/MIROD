import { useState } from "react";
import { FieldError, SelectField, TextField } from "../Auth/Fields";
import { icons } from "../../assets/icons";
import { categoryGroups, colors, materials, styles } from "../../data/buildFilters";
import { AgeChecks } from "./AgeChecks";
import { GenderChecks } from "./GenderChecks";
import { SeasonChecks } from "./SeasonChecks";
import "./Admin.css";

const labels = { name: "نام آیتم", category: "دسته بندی کلی", style: "سبک و استایل", material: "جنس پارچه", color: "رنگ بندی" };

// which fields sit next to the picture (top) and which go in two columns below (rest)
const layouts = {
    smart: { top: ["name", "genders", "ages", "seasons"], rest: ["style", "category", "material", "color"] },
    manual: { top: ["name", "category", "genders", "ages", "seasons", "style"], rest: ["material", "color"] },
};

// style, material and color are chosen from a menu (same lists as the filters of the Build page)
const menus = {
    style: { options: styles, placeholder: "سبک را انتخاب کنید" },
    material: { options: materials, placeholder: "جنس پارچه را انتخاب کنید" },
    color: { options: colors, placeholder: "رنگ را انتخاب کنید" },
};

const AI_FILLS = "بعد از «ساخت محصول» پر می‌شود";
const placeholders = {
    smart: { name: AI_FILLS, field: AI_FILLS, menu: AI_FILLS, site: AI_FILLS, page: AI_FILLS, price: AI_FILLS },
    manual: {
        name: "نام آیتم مورد نظر خود را وارد کنید",
        field: "بصورت دقیق بنویسید",
        menu: null, // the menus use their own placeholder
        site: "آدرس اصلی سایت را وارد کنید.",
        page: "آدرس دقیق صفحه همین محصول را وارد کنید.",
        price: "قیمت محصول را وارد کنید.",
    },
};

function ItemField({ name, form, ph, locked }) {
    const error = form.submitted ? form.errors[name] : "";

    if (name === "category") {
        return (
            <div>
                <SelectField
                    label={labels.category}
                    placeholder={ph.menu ?? "یکی را انتخاب کنید"}
                    value={form.values.category}
                    groups={categoryGroups}
                    disabled={locked}
                    onChange={(value) => form.setField("category", value)}
                />
                <FieldError>{error}</FieldError>
            </div>
        );
    }
    if (menus[name]) {
        return (
            <div>
                <SelectField
                    label={labels[name]}
                    placeholder={ph.menu ?? menus[name].placeholder}
                    value={form.values[name]}
                    options={menus[name].options}
                    disabled={locked}
                    onChange={(value) => form.setField(name, value)}
                />
                <FieldError>{error}</FieldError>
            </div>
        );
    }
    if (name === "genders") {
        return <GenderChecks value={form.values.genders} onChange={(value) => form.setField("genders", value)} error={error} disabled={locked} />;
    }
    if (name === "ages") {
        return <AgeChecks value={form.values.ages} onChange={(value) => form.setField("ages", value)} error={error} disabled={locked} />;
    }
    if (name === "seasons") {
        return <SeasonChecks value={form.values.seasons} onChange={(value) => form.setField("seasons", value)} error={error} disabled={locked} />;
    }
    return (
        <TextField
            label={labels[name]}
            placeholder={name === "name" ? ph.name : ph.field}
            value={form.values[name]}
            onChange={(event) => form.setField(name, event.target.value)}
            disabled={locked}
            error={error}
        />
    );
}

function PriceColumns({ form, ph, locked }) {
    const tiers = [
        { key: "economic", title: "اقتصادی", className: "md:border-e md:border-silver/50 md:pe-5" },
        { key: "luxury", title: "لوکس و برند", className: "md:ps-5" },
    ];
    const err = (tier, field) => (form.submitted ? form.errors[tier]?.[field] : "");

    return (
        <div className="tiers">
            {tiers.map(({ key, title, className }) => (
                <div key={key} className={`tier ${className}`}>
                    <h3 className="tier-title">{title}</h3>
                    <TextField label="آدرس اصلی سایت" inputMode="url" placeholder={ph.site} value={form.values[key].site}
                        onChange={(e) => form.setTierField(key, "site", e.target.value)} disabled={locked} error={err(key, "site")} />
                    <TextField label="آدرس دقیق صفحه ی سایت" inputMode="url" placeholder={ph.page} value={form.values[key].page}
                        onChange={(e) => form.setTierField(key, "page", e.target.value)} disabled={locked} error={err(key, "page")} />
                    <TextField label="قیمت محصول" inputMode="numeric" placeholder={ph.price} value={form.values[key].price}
                        onChange={(e) => form.setTierField(key, "price", e.target.value)} disabled={locked} />
                </div>
            ))}
        </div>
    );
}

/*
  title, variant ("smart" | "manual"), form (from useItemForm)
  topExtra: something above the first field (e.g. the "ساخت محصول" button)
  imageSlot: the picture column
  locked: nothing can be typed or chosen by hand (the smart card: only the AI fills the form)
  blockReason: a text -> "افزودن محصول" shows it instead of adding (e.g. "press ساخت محصول first")
*/
export function ItemCard({ title, variant, form, topExtra, imageSlot, onSubmit, locked = false, blockReason = "" }) {
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [failed, setFailed] = useState(false);
    const layout = layouts[variant];
    const ph = placeholders[variant];

    const handleAdd = async () => {
        setMessage("");
        setFailed(false);

        // checked first, so the red "field is empty" errors don't appear on a form the admin is not allowed to fill
        if (blockReason) {
            setFailed(true);
            setMessage(blockReason);
            return;
        }

        form.setSubmitted(true);
        if (Object.keys(form.errors).length > 0) return;

        if (!onSubmit) { // the smart card is not connected to a real AI yet
            setFailed(true);
            setMessage("افزودن از این بخش هنوز فعال نیست (هوش مصنوعی هنوز وصل نشده است).");
            return;
        }

        setSaving(true);
        try {
            await onSubmit({ ...form.values, photo: form.photo.file });
            form.reset();
            setMessage("محصول با موفقیت اضافه شد.");
        } catch (error) {
            setFailed(true);
            setMessage(error.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <section className="admin-card">
            <h2 className="admin-card-title">
                <img src={icons.user} alt="" className="h-8 w-8" />
                {title}
            </h2>

            <div className="mt-5 flex flex-col gap-5 md:flex-row">
                <div className="flex min-w-0 flex-1 flex-col gap-4">
                    {topExtra}
                    {layout.top.map((name) => <ItemField key={name} name={name} form={form} ph={ph} locked={locked} />)}
                </div>
                <div className="image-slot">{imageSlot}</div>
            </div>

            <div className="admin-grid-2">
                {layout.rest.map((name) => <ItemField key={name} name={name} form={form} ph={ph} locked={locked} />)}
            </div>

            <PriceColumns form={form} ph={ph} locked={locked} />

            <button type="button" className="admin-btn mt-6" onClick={handleAdd} disabled={saving}>
                {saving ? "در حال افزودن..." : "افزودن محصول"}
            </button>
            {message && <p role={failed ? "alert" : "status"} className={`admin-status ${failed ? "admin-status-error" : ""}`}>{message}</p>}
        </section>
    );
}
