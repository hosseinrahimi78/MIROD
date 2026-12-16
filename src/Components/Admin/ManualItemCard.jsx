import { addProduct } from "../../api/adminApi";
import { ImageBox } from "./ImageBox";
import { ItemCard } from "./ItemCard";
import { icons } from "../../assets/icons";
import { useImagePicker } from "./useImagePicker";
import { useItemForm } from "./useItemForm";

// The admin types everything by hand. onAdded: called after a product was saved (the lists reload).
export function ManualItemCard({ onAdded }) {
    const form = useItemForm();
    const picker = useImagePicker(form.photo, form.setPhoto);

    return (
        <ItemCard
            title="وارد کردن دستی آیتم های تک"
            variant="manual"
            onSubmit={addProduct}
            onAdded={onAdded}
            form={form}
            imageSlot={
                <>
                    <ImageBox photo={form.photo} picker={picker} icon={icons.imagePlus} label="افزودن تصویر"
                        error={form.submitted ? form.errors.photo : ""} />
                    <button type="button" className="admin-image-btn" onClick={picker.open}>
                        <img src={icons.cameraBrown} alt="" className="h-7 w-7" />
                        افزودن تصویر
                    </button>
                </>
            }
        />
    );
}
