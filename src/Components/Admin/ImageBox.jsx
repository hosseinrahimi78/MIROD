import { FieldError } from "../Auth/Fields";
import "./Admin.css";

/*
  The tall picture box.
  - with `picker` (from useImagePicker): clicking it opens the file chooser, and an x removes the photo
  - without `picker`: it only shows `photo` (used for the result of the AI)
*/
export function ImageBox({ photo, picker, icon, label, error }) {
    const content = photo ? (
        <img src={photo.url} alt="" className="h-full w-full object-cover" />
    ) : (
        <>
            <img src={icon} alt="" className="image-box-icon" />
            {label}
        </>
    );

    return (
        <div className="flex flex-col gap-2">
            <div className="relative">
                {picker ? (
                    <button type="button" className="image-box" onClick={picker.open} aria-label="انتخاب تصویر">
                        {content}
                    </button>
                ) : (
                    <div className="image-box">{content}</div>
                )}

                {/* a sibling of the box: a button can't sit inside another button */}
                {photo && picker && (
                    <button type="button" className="admin-remove" onClick={picker.remove} aria-label="حذف تصویر">
                        ×
                    </button>
                )}
            </div>

            <FieldError>{picker?.error || error}</FieldError>
            {picker && <input ref={picker.inputRef} type="file" accept="image/*" hidden onChange={picker.handlePick} />}
        </div>
    );
}
