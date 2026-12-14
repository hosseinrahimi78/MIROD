import { useEffect, useId, useRef, useState } from "react";
import { icons } from "../../assets/icons";
import { digitsOnly } from "./validators";
import "./Auth.css";

export function FieldError({ children }) {
    if (!children) return null;
    return (
        <p role="alert" className="field-error">
            <img src={icons.warning} alt="" className="mt-1 h-3 w-3 shrink-0" />
            {children}
        </p>
    );
}

export function FieldLabel({ icon, required, htmlFor, children }) {
    const Tag = htmlFor ? "label" : "span";
    return (
        <Tag htmlFor={htmlFor} className="field-label">
            {icon && <img src={icon} alt="" className="h-4 w-4" />}
            {children}
            {required && <span className="field-required">*</span>}
        </Tag>
    );
}

/* Normal text input. error = message (red state), valid = green check. */
export function TextField({ label, icon, required, error, valid, ...inputProps }) {
    const id = useId();
    return (
        <div className="field">
            {label && <FieldLabel htmlFor={id} icon={icon} required={required}>{label}</FieldLabel>}
            <div className={`field-box ${error ? "field-box-error" : ""}`}>
                <input id={id} className="field-input" aria-invalid={Boolean(error)} {...inputProps} />
                {error && <img src={icons.warning} alt="" className="field-status" />}
                {!error && valid && <img src={icons.check} alt="" className="field-status" />}
            </div>
            <FieldError>{error}</FieldError>
        </div>
    );
}

/* Numbers only. While typing: other characters are removed and the length is limited. */
export function NumberField({ label, icon, unit, value, onChange, onBlur, error, maxLength }) {
    const id = useId();
    const handleChange = (event) =>
        onChange(digitsOnly(event.target.value, maxLength).replace(/^0+/, ""));

    return (
        <div className="field">
            <FieldLabel htmlFor={id} icon={icon}>{label}</FieldLabel>
            <div className={`field-box ${error ? "field-box-error" : ""}`}>
                <input
                    id={id}
                    dir="ltr"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="----"
                    maxLength={maxLength}
                    value={value}
                    onChange={handleChange}
                    onBlur={onBlur}
                    aria-invalid={Boolean(error)}
                    className="field-input text-center"
                />
                <span className="field-unit">{unit}</span>
            </div>
            <FieldError>{error}</FieldError>
        </div>
    );
}

/* Custom dropdown (a native <select> can't have the hover style from the design). */
export function SelectField({ label, icon, value, options, onChange, placeholder = "انتخاب کنید" }) {
    const [open, setOpen] = useState(false);
    const wrapRef = useRef(null);

    // close when clicking outside or pressing Escape
    useEffect(() => {
        if (!open) return;
        const onDown = (event) => {
            if (!wrapRef.current?.contains(event.target)) setOpen(false);
        };
        const onKey = (event) => event.key === "Escape" && setOpen(false);
        document.addEventListener("mousedown", onDown);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onDown);
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    return (
        <div className="field" ref={wrapRef}>
            <FieldLabel icon={icon}>{label}</FieldLabel>
            <div className="relative">
                <button
                    type="button"
                    className="select-btn"
                    aria-haspopup="listbox"
                    aria-expanded={open}
                    onClick={() => setOpen((current) => !current)}
                >
                    <span className={value ? "" : "text-ashen/50"}>{value || placeholder}</span>
                    {/* image points left when closed, down when open */}
                    <img
                        src={icons.chevronBlack}
                        alt=""
                        className={`h-3 w-3 transition-transform duration-200 ${open ? "-rotate-90" : ""}`}
                    />
                </button>

                {open && (
                    <ul role="listbox" className="select-list">
                        {options.map((option) => (
                            <li key={option} role="option" aria-selected={option === value}>
                                <button
                                    type="button"
                                    className={`select-option ${option === value ? "select-option-active" : ""}`}
                                    onClick={() => {
                                        onChange(option);
                                        setOpen(false);
                                    }}
                                >
                                    {option}
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}

/* Two-option switch, e.g. آقا / خانم. options: [{ value, label }] */
export function SegmentedToggle({ options, value, onChange }) {
    return (
        <div className="seg" role="group">
            {options.map((option) => (
                <button
                    type="button"
                    key={option.value}
                    aria-pressed={value === option.value}
                    onClick={() => onChange(option.value)}
                    className={`seg-btn ${value === option.value ? "seg-btn-active" : ""}`}
                >
                    {option.label}
                </button>
            ))}
        </div>
    );
}
