import { FieldError } from "../Auth/Fields";
import { genderOptions } from "../../data/buildFilters";
import "../Build/Build.css"; // the brown checkbox look (.check-box)
import "./Admin.css";

// Who the clothing is for: tick one of them, or both (unisex).
export function GenderChecks({ value, onChange, error }) {
    const toggle = (gender) =>
        onChange(value.includes(gender) ? value.filter((g) => g !== gender) : [...value, gender]);

    return (
        <div className="field">
            <span className="field-label">مناسب برای</span>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
                {genderOptions.map((gender) => {
                    const checked = value.includes(gender);
                    return (
                        <button
                            key={gender}
                            type="button"
                            role="checkbox"
                            aria-checked={checked}
                            onClick={() => toggle(gender)}
                            className="season-check"
                        >
                            <span className={`check-box ${checked ? "check-box-on" : ""}`}>
                                {checked && (
                                    <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M3 8.5l3.2 3L13 4.5" />
                                    </svg>
                                )}
                            </span>
                            {gender}
                        </button>
                    );
                })}
            </div>
            <FieldError>{error}</FieldError>
        </div>
    );
}
