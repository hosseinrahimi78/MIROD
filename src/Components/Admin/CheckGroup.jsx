import { FieldError } from "../Auth/Fields";
import "../Build/Build.css"; // the brown checkbox look (.check-box)
import "./Admin.css";

// A row of tick boxes (several can be ticked). Used for the gender, the age group and the season of an item.
export function CheckGroup({ label, options, value, onChange, error, disabled = false }) {
    const toggle = (option) =>
        onChange(value.includes(option) ? value.filter((item) => item !== option) : [...value, option]);

    return (
        <div className="field check-field">
            <span className="field-label">{label}</span>
            <div className="check-row">
                {options.map((option) => {
                    const checked = value.includes(option);
                    return (
                        <button
                            key={option}
                            type="button"
                            role="checkbox"
                            aria-checked={checked}
                            disabled={disabled}
                            onClick={() => toggle(option)}
                            className="season-check"
                        >
                            <span className={`check-box ${checked ? "check-box-on" : ""}`}>
                                {checked && (
                                    <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M3 8.5l3.2 3L13 4.5" />
                                    </svg>
                                )}
                            </span>
                            {option}
                        </button>
                    );
                })}
            </div>
            <FieldError>{error}</FieldError>
        </div>
    );
}
