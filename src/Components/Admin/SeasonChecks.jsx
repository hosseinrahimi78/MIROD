import { FieldError } from "../Auth/Fields";
import "../Build/Build.css"; // the brown checkbox look (.check-box)
import "./Admin.css";

const seasons = ["بهار", "تابستان", "پاییز", "زمستان", "چهارفصل"];

export function SeasonChecks({ value, onChange, error }) {
    const toggle = (season) =>
        onChange(value.includes(season) ? value.filter((s) => s !== season) : [...value, season]);

    return (
        <div className="field">
            <span className="field-label">فصل</span>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
                {seasons.map((season) => {
                    const checked = value.includes(season);
                    return (
                        <button
                            key={season}
                            type="button"
                            role="checkbox"
                            aria-checked={checked}
                            onClick={() => toggle(season)}
                            className="season-check"
                        >
                            <span className={`check-box ${checked ? "check-box-on" : ""}`}>
                                {checked && (
                                    <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M3 8.5l3.2 3L13 4.5" />
                                    </svg>
                                )}
                            </span>
                            {season}
                        </button>
                    );
                })}
            </div>
            <FieldError>{error}</FieldError>
        </div>
    );
}
