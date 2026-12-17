import { AiProfileGate } from "../Components/Auth/AiProfileGate";
import { useState } from "react";
import { Link } from "react-router";
import { PhotoUpload } from "../Components/SmartSuggest/PhotoUpload";
import { QuickFilters } from "../Components/SmartSuggest/QuickFilters";
import { icons } from "../assets/icons";
import "../Components/SmartSuggest/SmartSuggest.css";

function SmartSuggestContent() {
    const [photo, setPhoto] = useState(null);
    const [occasion, setOccasion] = useState("");
    const [gender, setGender] = useState("");

    const handleSuggest = () => {
        console.log({ photo, occasion, gender });
    };
    return (
        <main dir="rtl" className="bg-cream px-4 py-6 md:px-12 md:py-10">
            <section className="suggest-card">
                <h1 className="suggest-title">پیشنهاد هوشمند استایل با هوش‌مصنوعی</h1>
                <p className="suggest-subtitle">
                    عکس لباس خود را آپلود کنید تا هوش‌مصنوعی، بهترین استایل‌ها را متناسب با شما پیشنهاد دهد.
                </p>

                <PhotoUpload photo={photo} onChange={setPhoto} />

                <h2 className="suggest-filters-title">فیلترهای سریع (اختیاری)</h2>
                <QuickFilters
                    occasion={occasion}
                    gender={gender}
                    onOccasionChange={setOccasion}
                    onGenderChange={setGender}
                />

                <div className="suggest-actions">
                    <button type="button" className="suggest-primary" onClick={handleSuggest}>
                        <img src={icons.starWhite} alt="" className="h-5 w-5" />
                        پیشنهاد بهترین استایل
                    </button>
                    <Link to="/smart/suggestions" className="suggest-secondary">
                        مشاهده تمام استایل‌های پیشنهادی
                        <img src={icons.nextBrown} alt="" className="h-5 w-5 scale-x-[-1]" />
                    </Link>
                </div>
            </section>
        </main>
    );
}

export function SmartSuggest() {
    return <AiProfileGate><SmartSuggestContent /></AiProfileGate>;
}
