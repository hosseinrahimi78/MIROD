import { useState } from "react";
import { ImageBox } from "./ImageBox";
import { ItemCard } from "./ItemCard";
import { icons } from "../../assets/icons";
import { useItemForm } from "./useItemForm";

const NOT_READY = "این بخش هنوز فعال نیست؛ هوش مصنوعی بعداً به آن وصل می‌شود.";

/*
  The smart form is only a place for the AI. Nothing can be typed, chosen or uploaded by hand here:
  later the "ساخت محصول" button will fill ALL the fields by itself (and the picture), then "افزودن محصول" adds the product.
  Until the AI is connected the button only says so.

  To connect it later:
    1. in handleBuild: call the AI, then  form.setValues({ ...emptyItem(), ...answer })  and  form.setPhoto(...)
       (the answer may only use the values of the menus in data/buildFilters.js; validateItem() checks it)
    2. pass `blockReason=""` and `onSubmit={addProduct}` to the ItemCard, and `locked` stays as it is.
  (api/adminApi.js still has analyzeItemPhoto, the example of such a call.)
*/
export function SmartItemCard({ onAdded }) {
    const form = useItemForm(); // stays empty: the fields are locked
    const [note, setNote] = useState("");

    const handleBuild = () => setNote(NOT_READY);

    return (
        <ItemCard
            title="وارد کردن هوشمند آیتم های تک"
            variant="smart"
            form={form}
            locked
            blockReason={NOT_READY}
            onAdded={onAdded}
            topExtra={
                <div className="pt-4">
                    <button type="button" className="admin-build" onClick={handleBuild}>
                        ساخت محصول
                    </button>
                    {note && <p role="status" className="admin-status !mt-3">{note}</p>}
                </div>
            }
            imageSlot={<ImageBox photo={null} icon={icons.imageSparkleGray} label="عکس خالی است" />}
        />
    );
}
