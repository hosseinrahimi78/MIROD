import { useRef } from "react";
import { icons } from "../../assets/icons";
import "./SmartSuggest.css";

/*
  Controlled component.
  photo: null or { file, url }   (url is a local preview)
  onChange(photo)  - called with null when the user removes the photo
*/
export function PhotoUpload({ photo, onChange }) {
    const galleryRef = useRef(null);
    const cameraRef = useRef(null);

    const handlePick = (event) => {
        const file = event.target.files?.[0];
        if (!file) return;

        if (photo) URL.revokeObjectURL(photo.url); // free the old preview
        onChange({ file, url: URL.createObjectURL(file) });
        event.target.value = ""; // lets the user pick the same file again
    };

    const remove = () => {
        if (photo) URL.revokeObjectURL(photo.url);
        onChange(null);
    };

    return (
        <div className="upload-zone">
            <p className="upload-text">
                با استفاده از یکی از گزینه های زیر عکس خود را ارسال کنید.
            </p>

            {/* The big box. Clicking it opens the gallery too. The x button is a sibling (a button can't sit inside a button). */}
            <div className="upload-slot">
                <button
                    type="button"
                    className="upload-box"
                    onClick={() => galleryRef.current.click()}
                    aria-label="افزودن عکس"
                >
                    {photo ? (
                        <img src={photo.url} alt="عکس انتخاب‌شده" className="h-full w-full object-cover" />
                    ) : (
                        <>
                            <img src={icons.imagePlus} alt="" className="h-10 w-10 md:h-14 md:w-14" />
                            عکس خود را اضافه کنید
                        </>
                    )}
                </button>
                {photo && (
                    <button type="button" className="upload-remove" onClick={remove} aria-label="حذف عکس">
                        ×
                    </button>
                )}
            </div>

            <div className="source-buttons">
                <button type="button" className="source-btn" onClick={() => galleryRef.current.click()}>
                    <img src={icons.gallery} alt="" className="h-5 w-5" />
                    آپلود از گالری
                </button>
                <button type="button" className="source-btn" onClick={() => cameraRef.current.click()}>
                    <img src={icons.cameraBrown} alt="" className="h-5 w-5" />
                    گرفتن عکس با دوربین
                </button>
            </div>

            {/* hidden inputs: the buttons above click these */}
            <input ref={galleryRef} type="file" accept="image/*" hidden onChange={handlePick} />
            <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={handlePick} />
        </div>
    );
}
