import { Fragment } from "react";
import { icons } from "../../assets/icons";
import "./SmartSuggest.css";

const occasions = [
    { label: "روزمره", icon: icons.sun },
    { label: "رسمی", icon: icons.briefcase },
    { label: "مهمانی", icon: icons.wine },
];

const genders = [
    { label: "زنانه", icon: icons.female },
    { label: "مردانه", icon: icons.male },
];

// Row of pills joined by a thin line. Clicking the selected pill unselects it.
function PillGroup({ options, value, onChange }) {
    return (
        <div className="flex items-center">
            {options.map((option, index) => {
                const selected = value === option.label;

                return (
                    <Fragment key={option.label}>
                        {index > 0 && <span className="pill-link" />}
                        <button
                            type="button"
                            aria-pressed={selected}
                            onClick={() => onChange(selected ? "" : option.label)}
                            className={`pill ${selected ? "pill-active" : "pill-idle"}`}
                        >
                            {option.label}
                            <img src={option.icon} alt="" className="h-4 w-4" />
                        </button>
                    </Fragment>
                );
            })}
        </div>
    );
}

export function QuickFilters({ occasion, gender, onOccasionChange, onGenderChange }) {
    return (
        <div className="suggest-filters">
            <div className="suggest-group">
                <span className="suggest-label">مناسبت:</span>
                <PillGroup options={occasions} value={occasion} onChange={onOccasionChange} />
            </div>

            <span className="hidden h-8 w-px bg-ashen/40 md:block" />

            <div className="suggest-group">
                <span className="suggest-label">جنسیت:</span>
                <PillGroup options={genders} value={gender} onChange={onGenderChange} />
            </div>
        </div>
    );
}
