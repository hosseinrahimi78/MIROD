import { useEffect, useRef, useState } from "react";
import { icons } from "../../assets/icons";
import "./SmartSuggest.css";

/*
  Controlled component.
  photo: null or { file, url } (url is a local preview kept alive by the transient style store).
*/
export function PhotoUpload({ photo, onChange, onError = () => {} }) {
    const galleryRef = useRef(null);
    const cameraRef = useRef(null);
    const videoRef = useRef(null);
    const streamRef = useRef(null);
    const [cameraOpen, setCameraOpen] = useState(false);

    const stopCamera = () => {
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        setCameraOpen(false);
    };

    useEffect(() => {
        if (cameraOpen && videoRef.current && streamRef.current) {
            videoRef.current.srcObject = streamRef.current;
            videoRef.current.play().catch(() => onError("پخش تصویر دوربین ممکن نشد؛ دوباره تلاش کنید."));
        }
    }, [cameraOpen, onError]);

    useEffect(() => () => {
        streamRef.current?.getTracks().forEach((track) => track.stop());
    }, []);

    const acceptFile = (file) => {
        if (!file) return;
        onError("");
        if (!file.type?.startsWith("image/")) {
            onError("فایل انتخاب‌شده تصویر نیست. لطفاً یک عکس انتخاب کنید.");
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            onError("حجم عکس باید کمتر از ۵ مگابایت باشد.");
            return;
        }
        if (photo) URL.revokeObjectURL(photo.url);
        onChange({ file, url: URL.createObjectURL(file) });
    };

    const handlePick = (event) => {
        acceptFile(event.target.files?.[0]);
        event.target.value = "";
    };

    const openCamera = async () => {
        onError("");
        if (!navigator.mediaDevices?.getUserMedia) {
            cameraRef.current?.click();
            return;
        }
        try {
            streamRef.current = await navigator.mediaDevices.getUserMedia({
                audio: false,
                video: { facingMode: { ideal: "environment" }, width: { ideal: 1600 }, height: { ideal: 1200 } },
            });
            setCameraOpen(true);
        } catch (error) {
            const message = error?.name === "NotAllowedError"
                ? "اجازه دسترسی به دوربین داده نشد. مجوز دوربین مرورگر را فعال کنید."
                : error?.name === "NotFoundError"
                    ? "دوربینی روی این دستگاه پیدا نشد. می‌توانید عکس را از حافظه انتخاب کنید."
                    : "باز کردن دوربین ممکن نشد. لطفاً از گزینه آپلود از گالری استفاده کنید.";
            onError(message);
        }
    };

    const capturePhoto = () => {
        const video = videoRef.current;
        if (!video?.videoWidth || !video?.videoHeight) {
            onError("دوربین هنوز آماده عکس‌گرفتن نیست؛ چند لحظه صبر کنید.");
            return;
        }
        const canvas = document.createElement("canvas");
        const scale = Math.min(1, 1600 / Math.max(video.videoWidth, video.videoHeight));
        canvas.width = Math.round(video.videoWidth * scale);
        canvas.height = Math.round(video.videoHeight * scale);
        const context = canvas.getContext("2d");
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
            if (!blob) {
                onError("ذخیره عکس دوربین انجام نشد؛ دوباره تلاش کنید.");
                return;
            }
            acceptFile(new File([blob], "mirod-camera-photo.jpg", { type: "image/jpeg" }));
            stopCamera();
        }, "image/jpeg", 0.88);
    };

    const remove = () => {
        if (photo) URL.revokeObjectURL(photo.url);
        onError("");
        onChange(null);
    };

    return (
        <div className="upload-zone">
            <p className="upload-text">
                با استفاده از یکی از گزینه‌های زیر، عکس یک آیتم از استایل خود را ارسال کنید.
            </p>

            <div className="upload-slot">
                <button
                    type="button"
                    className="upload-box"
                    onClick={() => galleryRef.current?.click()}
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
                <button type="button" className="source-btn" onClick={() => galleryRef.current?.click()}>
                    <img src={icons.gallery} alt="" className="h-5 w-5" />
                    آپلود از حافظه دستگاه
                </button>
                <button type="button" className="source-btn" onClick={openCamera}>
                    <img src={icons.cameraBrown} alt="" className="h-5 w-5" />
                    گرفتن عکس با دوربین
                </button>
            </div>

            <input ref={galleryRef} type="file" accept="image/*" hidden onChange={handlePick} />
            <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={handlePick} />

            {cameraOpen && (
                <div className="camera-backdrop" role="dialog" aria-modal="true" aria-label="دوربین">
                    <div className="camera-panel">
                        <video ref={videoRef} className="camera-video" autoPlay playsInline muted />
                        <div className="camera-actions">
                            <button type="button" className="camera-capture" onClick={capturePhoto}>گرفتن عکس</button>
                            <button type="button" className="camera-cancel" onClick={stopCamera}>انصراف</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
