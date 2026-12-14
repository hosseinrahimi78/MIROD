import { useState } from "react";
import { subOptions } from "../../data/buildFilters";
import { digitsOnly } from "../Auth/validators";

// "دسته بندی کلی" is chosen from this list (the sub-categories of the Build Style page)
export const categoryOptions = Object.values(subOptions).flat();

const emptyTier = () => ({ site: "", page: "", price: "" });
const emptyItem = () => ({
    name: "", category: "", genders: [], seasons: [], style: "", material: "", color: "",
    economic: emptyTier(), luxury: emptyTier(),
});

const urlLike = /^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(\/\S*)?$/i;

// returns { fieldName: message } (tiers: { economic: { site, page } })
export function validateItem(values, photo) {
    const errors = {};
    if (!photo) errors.photo = "تصویر محصول را اضافه کنید.";
    if (values.name.trim().length < 2) errors.name = "لطفاً نام آیتم را وارد کنید.";
    if (!categoryOptions.includes(values.category)) errors.category = "لطفاً دسته بندی کلی را انتخاب کنید.";
    if (values.genders.length === 0) errors.genders = "حداقل یکی از گزینه‌ها را انتخاب کنید.";
    if (values.seasons.length === 0) errors.seasons = "حداقل یک فصل را انتخاب کنید.";

    ["economic", "luxury"].forEach((tier) => {
        const tierErrors = {};
        const { site, page } = values[tier];
        if (site && !urlLike.test(site.trim())) tierErrors.site = "آدرس سایت معتبر نیست؛ مثلاً mango.com";
        if (page && !urlLike.test(page.trim())) tierErrors.page = "آدرس صفحه معتبر نیست.";
        if (Object.keys(tierErrors).length) errors[tier] = tierErrors;
    });
    return errors;
}

// Holds one item form (used by the smart card and the manual card)
export function useItemForm() {
    const [values, setValues] = useState(emptyItem);
    const [photo, setPhoto] = useState(null);
    const [submitted, setSubmitted] = useState(false);

    const setField = (key, value) => setValues((current) => ({ ...current, [key]: value }));
    const setTierField = (tier, key, value) =>
        setValues((current) => ({
            ...current,
            [tier]: { ...current[tier], [key]: key === "price" ? digitsOnly(value, 12) : value },
        }));

    const reset = () => {
        if (photo) URL.revokeObjectURL(photo.url);
        setValues(emptyItem());
        setPhoto(null);
        setSubmitted(false);
    };

    return { values, setValues, photo, setPhoto, submitted, setSubmitted, errors: validateItem(values, photo), setField, setTierField, reset };
}
