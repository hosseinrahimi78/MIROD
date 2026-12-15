import { useRef, useState } from "react";
import { addProduct, analyzeItemPhoto } from "../../api/adminApi";
import { ImageBox } from "./ImageBox";
import { ItemCard } from "./ItemCard";
import { icons } from "../../assets/icons";
import { useImagePicker } from "./useImagePicker";
import { emptyItem, useItemForm, validateItem } from "./useItemForm";

// Until the real AI is connected (api/adminApi.js -> analyzeItemPhoto) it only returns a fixed example,
// so adding from this card is switched off: a wrong product must not reach the database.
// When the AI is real, change this to true.
const AI_READY = false;

// What the admin sees if the AI did not fill one of the required parts
const fieldNames = { name: "نام آیتم", category: "دسته بندی کلی", genders: "جنسیت", ages: "رده سنی", seasons: "فصل", style: "سبک و استایل", material: "جنس پارچه", color: "رنگ بندی" };

// Pick a photo -> "ساخت محصول" asks the AI to fill ALL the fields -> check them -> "افزودن محصول".
// Nothing in the form can be typed or chosen by hand (locked): only the AI fills it.
export function SmartItemCard() {
    const form = useItemForm();
    const [building, setBuilding] = useState(false);
    const [built, setBuilt] = useState(false); // true = the form was filled by the AI for the CURRENT photo
    const [buildError, setBuildError] = useState("");
    const buildRun = useRef(0); // lets us ignore an answer that comes back after the photo was changed

    // a new or removed photo = the old AI answer no longer matches it, so the form is emptied
    const handlePhotoChange = (photo) => {
        buildRun.current += 1;
        form.setValues(emptyItem());
        form.setPhoto(photo);
        form.setSubmitted(false); // no red "empty field" errors on a form the admin can't fill
        setBuilt(false);
        setBuildError("");
        setBuilding(false);
    };
    const picker = useImagePicker(form.photo, handlePhotoChange);

    const handleBuild = async () => {
        const run = ++buildRun.current;
        setBuilding(true);
        setBuilt(false);
        setBuildError("");
        form.setSubmitted(false);
        try {
            const result = await analyzeItemPhoto(form.photo.file); // TODO: real AI
            if (run !== buildRun.current) return; // the photo changed meanwhile

            const values = { ...emptyItem(), ...result };
            const missing = Object.keys(validateItem(values, form.photo)).filter((key) => fieldNames[key]);
            form.setValues(values);

            if (missing.length > 0) {
                setBuildError(`هوش مصنوعی این بخش‌ها را درست تشخیص نداد: ${missing.map((key) => fieldNames[key]).join("، ")}. دوباره «ساخت محصول» را بزنید یا عکس دیگری انتخاب کنید.`);
                return;
            }
            setBuilt(true);
        } catch (error) {
            if (run !== buildRun.current) return;
            setBuildError(error.message || "ساخت محصول انجام نشد؛ دوباره تلاش کنید.");
        } finally {
            if (run === buildRun.current) setBuilding(false);
        }
    };

    const blockReason = !form.photo
        ? "ابتدا عکس محصول را انتخاب کنید."
        : !built
            ? "ابتدا روی «ساخت محصول» بزنید تا فرم توسط هوش مصنوعی پر شود."
            : "";

    return (
        <ItemCard
            title="وارد کردن هوشمند آیتم های تک"
            variant="smart"
            form={form}
            locked
            blockReason={blockReason}
            onSubmit={
                AI_READY
                    ? async (values) => {
                          await addProduct(values);
                          setBuilt(false); // the form was emptied: a new product needs a new "ساخت محصول"
                      }
                    : undefined
            }
            topExtra={
                <>
                    <button type="button" className="admin-btn" disabled={!form.photo || building} onClick={handleBuild}>
                        {building ? "در حال ساخت..." : "ساخت محصول"}
                    </button>
                    {buildError && (
                        <p role="alert" className="admin-status admin-status-error !mt-0 text-start">
                            {buildError}
                        </p>
                    )}
                </>
            }
            imageSlot={
                <ImageBox photo={form.photo} picker={picker} icon={icons.imageSparkle} label="عکس خالی است" />
            }
        />
    );
}
