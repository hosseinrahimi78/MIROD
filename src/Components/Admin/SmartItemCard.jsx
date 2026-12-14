import { useState } from "react";
import { analyzeItemPhoto } from "../../api/adminApi";
import { ImageBox } from "./ImageBox";
import { ItemCard } from "./ItemCard";
import { icons } from "../../assets/icons";
import { useImagePicker } from "./useImagePicker";
import { useItemForm } from "./useItemForm";

// Pick a photo -> "ساخت محصول" asks the AI to fill the fields -> check them -> add.
export function SmartItemCard() {
    const form = useItemForm();
    const picker = useImagePicker(form.photo, form.setPhoto);
    const [building, setBuilding] = useState(false);

    const handleBuild = async () => {
        setBuilding(true);
        const result = await analyzeItemPhoto(form.photo.file); // TODO: real AI
        form.setValues((current) => ({ ...current, ...result }));
        setBuilding(false);
    };

    return (
        <ItemCard
            title="وارد کردن هوشمند آیتم های تک"
            variant="smart"
            form={form}
            topExtra={
                <button type="button" className="admin-btn" disabled={!form.photo || building} onClick={handleBuild}>
                    {building ? "در حال ساخت..." : "ساخت محصول"}
                </button>
            }
            imageSlot={
                <ImageBox photo={form.photo} picker={picker} icon={icons.imageSparkle} label="عکس خالی است"
                    error={form.submitted ? form.errors.photo : ""} />
            }
        />
    );
}
