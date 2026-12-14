import { useRef, useState } from "react";
import { FieldError } from "../Auth/Fields";
import { icons } from "../../assets/icons";
import { validateImage } from "../Auth/validators";
import { ProfileSection } from "./ProfileSection";

/* Full-length photo used by the AI try-on. photo: null or { file, url } */
export function SmartPhotoCard({ photo, onChange }) {
    const inputRef = useRef(null);
    const [error, setError] = useState("");

    const handlePick = (event) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;

        const message = validateImage(file);
        setError(message);
        if (message) return;

        if (photo) URL.revokeObjectURL(photo.url);
        onChange({ file, url: URL.createObjectURL(file) });
    };

    const remove = () => {
        if (photo) URL.revokeObjectURL(photo.url);
        onChange(null);
    };

    return (
        <ProfileSection icon={icons.gallery} title="تصویر هوشمند پرو">
            <div className="mt-4 flex items-stretch gap-4">
                <div className="flex min-w-0 flex-1 flex-col gap-3">
                    <div className="upload-area">
                        <img src={icons.cloudUpload} alt="" className="h-10 w-10" />
                        <button type="button" className="auth-btn !h-8 !w-auto px-6 text-xs" onClick={() => inputRef.current.click()}>
                            بارگذاری تصویر
                        </button>
                        <FieldError>{error}</FieldError>
                    </div>
                    <p className="tip-box">
                        <img src={icons.lightbulb} alt="" className="mt-0.5 h-4 w-4 shrink-0" />
                        برای تن‌خور شدن ست‌ها، بارگذاری عکس قدی الزامی است. برای نتیجه بهتر، با لباس ساده و چسبان عکس بگیرید.
                    </p>
                </div>

                <div className="relative flex aspect-3/5 w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-silver bg-cream-light md:w-36">
                    {photo ? (
                        <>
                            <img src={photo.url} alt="تصویر قدی" className="h-full w-full object-cover" />
                            <button
                                type="button"
                                onClick={remove}
                                aria-label="حذف عکس"
                                className="absolute left-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-white/80 text-xs text-ashen"
                            >
                                ×
                            </button>
                        </>
                    ) : (
                        <button type="button" onClick={() => inputRef.current.click()} className="flex flex-col items-center gap-2 px-2 text-center font-inter text-[10px] font-bold text-ashen">
                            <img src={icons.imagePlus} alt="" className="h-8 w-8" />
                            عکس خود را اضافه کنید
                        </button>
                    )}
                </div>
            </div>
            <input ref={inputRef} type="file" accept="image/*" hidden onChange={handlePick} />
        </ProfileSection>
    );
}
