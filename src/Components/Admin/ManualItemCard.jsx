import { addProduct } from "../../api/adminApi";
import { ImageBox } from "./ImageBox";
import { ItemCard } from "./ItemCard";
import { icons } from "../../assets/icons";
import { useImagePicker } from "./useImagePicker";
import { useItemForm } from "./useItemForm";

// The admin types everything by hand.
export function ManualItemCard() {
    const form = useItemForm();
    const picker = useImagePicker(form.photo, form.setPhoto);

    return (
        <ItemCard
            title="وارد کردن دستی آیتم های تک"
            variant="manual"
            onSubmit={addProduct}
            form={form}
            imageSlot={
                <>
                    <ImageBox photo={form.photo} picker={picker} icon={icons.imagePlus} label="افزودن تصویر"
                        error={form.submitted ? form.errors.photo : ""} />
                    <button type="button" className="admin-btn-outline mt-3" onClick={picker.open}>
                        <img src={icons.cameraBrown} alt="" className="h-5 w-5" />
                        افزودن تصویر
                    </button>
                </>
            }
        />
    );
}
