import { useState } from "react";
import { NumberField, SegmentedToggle, SelectField, FieldLabel } from "../Auth/Fields";
import { icons } from "../../assets/icons";
import { validateRange } from "../Auth/validators";
import { ProfileSection } from "./ProfileSection";

// Number fields: what is allowed in each one (the "1 to 99, max 2 digits" rule from the design).
const numeric = {
    height: { label: "قد", unit: "سانتی‌متر", icon: icons.height, min: 100, max: 250, maxLength: 3 },
    weight: { label: "وزن", unit: "کیلوگرم", icon: icons.weight, min: 30, max: 250, maxLength: 3 },
    age: { label: "سن", unit: "سال", icon: icons.age, min: 1, max: 99, maxLength: 2 },
    chest: { label: "دور سینه", unit: "سانتی‌متر", icon: icons.chest, min: 50, max: 200, maxLength: 3 },
    waist: { label: "دور کمر", unit: "سانتی‌متر", icon: icons.waist, min: 40, max: 200, maxLength: 3 },
    hip: { label: "دور باسن", unit: "سانتی‌متر", icon: icons.hip, min: 50, max: 200, maxLength: 3 },
    pantsSize: { label: "سایز شلوار", unit: "اینچ", icon: icons.pantsSize, min: 20, max: 60, maxLength: 2 },
};

const shirtSizes = ["S", "M", "L", "XL", "XXL"];
const pantsLengths = ["کوتاه", "متوسط", "بلند"];
const genders = [{ value: "male", label: "آقا" }, { value: "female", label: "خانم" }];

export const emptyBody = {
    height: "", weight: "", age: "", gender: "",
    shirtSize: "", pantsSize: "", pantsLength: "",
    chest: "", waist: "", hip: "",
};

// Only the fields that are visible for the chosen gender are checked.
// Used by the page before saving.
export function getBodyErrors(body) {
    const keys = ["height", "weight", "age", ...(body.gender === "male" ? ["pantsSize"] : ["chest", "waist", "hip"])];
    return Object.fromEntries(
        keys
            .map((key) => [key, validateRange(body[key], numeric[key].min, numeric[key].max, numeric[key].label)])
            .filter(([, message]) => message)
    );
}

export function BodyMeasurements({ body, onChange, showErrors }) {
    const [touched, setTouched] = useState({});
    const errors = getBodyErrors(body);

    const num = (key) => (
        <NumberField
            key={key}
            label={numeric[key].label}
            icon={numeric[key].icon}
            unit={numeric[key].unit}
            maxLength={numeric[key].maxLength}
            required={key === "age"}
            value={body[key]}
            onChange={(value) => onChange(key, value)}
            onBlur={() => setTouched((current) => ({ ...current, [key]: true }))}
            error={showErrors || touched[key] ? errors[key] : ""}
        />
    );

    return (
        <ProfileSection icon={icons.ruler} title="اندازه‌ها و تناسب اندام">
            <div className="measure-grid">
                {num("height")}
                {num("weight")}
                {num("age")}

                <div className="field">
                    <FieldLabel icon={icons.gender} required>جنسیت</FieldLabel>
                    <SegmentedToggle options={genders} value={body.gender} onChange={(value) => onChange("gender", value)} />
                </div>

                {body.gender === "male" ? (
                    <>
                        <SelectField label="سایز لباس" icon={icons.shirtSize} value={body.shirtSize} options={shirtSizes} onChange={(value) => onChange("shirtSize", value)} />
                        {num("pantsSize")}
                        <SelectField label="قد شلوار" icon={icons.pantsLength} value={body.pantsLength} options={pantsLengths} onChange={(value) => onChange("pantsLength", value)} />
                    </>
                ) : body.gender === "female" ? (
                    <>
                        {num("chest")}
                        {num("waist")}
                        {num("hip")}
                    </>
                ) : null}
            </div>

            <p className="info-banner">
                <img src={icons.infoBrown} alt="" className="h-5 w-5 shrink-0" />
                سن و جنسیت برای قابلیت‌های هوشمند ضروری‌اند؛ واردکردن سایر اندازه‌ها اختیاری است و به دقیق‌تر شدن نتیجه کمک می‌کند.
            </p>
        </ProfileSection>
    );
}
