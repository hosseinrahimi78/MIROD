import { useRef, useState } from "react";
import { validateImage } from "../Auth/validators";

/*
  Everything a photo picker needs.
  photo: null or { file, url }.  onChange(newPhoto | null)
*/
export function useImagePicker(photo, onChange) {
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

    return { inputRef, handlePick, remove, error, open: () => inputRef.current?.click() };
}
