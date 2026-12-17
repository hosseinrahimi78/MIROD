import { useRef, useState } from "react";
import { icons } from "../../assets/icons";
import { validateImage } from "./validators";
import { FieldError } from "./Fields";
import "./Auth.css";

/*
  Round photo + button.  photo: null or { file, url }.  onChange(photo)
*/
export function AvatarPicker({ photo, onChange, label = "افزودن عکس پروفایل (اختیاری)", size = "h-20 w-20", allowRemove = true }) {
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

    return (
        <div className="flex flex-col items-center gap-3">
            <div className={`avatar ${size} ${photo ? "border-2 border-brown" : ""}`}>
                <img src={photo?.url ?? icons.avatar} alt="" className="h-full w-full object-cover" />
            </div>
            <div className="flex flex-wrap justify-center gap-2">
                <button type="button" className="pill-btn" onClick={() => inputRef.current.click()}>
                    <img src={icons.cameraBrown} alt="" className="h-4 w-4" />
                    {label}
                </button>
                {photo && allowRemove && <button type="button" className="pill-btn" onClick={() => onChange(null)}>حذف عکس</button>}
            </div>
            <input ref={inputRef} type="file" accept="image/*" hidden onChange={handlePick} />
            <FieldError>{error}</FieldError>
        </div>
    );
}
