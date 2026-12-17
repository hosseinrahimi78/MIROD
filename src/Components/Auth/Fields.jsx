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
            <div className={`field-box ${error ? "field-box-error" : ""} ${inputProps.disabled ? "field-box-disabled" : ""}`}>
                <input id={id} className="field-input" aria-invalid={Boolean(error)} {...inputProps} />
                {error && <img src={icons.warning} alt="" className="field-status" />}
                {!error && valid && <img src={icons.check} alt="" className="field-status" />}
            </div>
            <FieldError>{error}</FieldError>
        </div>
    );
}

/* Numbers only. While typing: other characters are removed and the length is limited. */
export function NumberField({ label, icon, unit, value, onChange, onBlur, error, maxLength, required = false }) {
    const id = useId();
    const handleChange = (event) =>
        onChange(digitsOnly(event.target.value, maxLength).replace(/^0+/, ""));

    return (
        <div className="field">
            <FieldLabel htmlFor={id} icon={icon} required={required}>{label}</FieldLabel>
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

// an option can be a plain string or { value, label, hex } (hex shows a color dot)
const normalizeOption = (option) => (typeof option === "string" ? { value: option, label: option } : option);

/*
  Custom dropdown (a native <select> can't have the hover style from the design).
  - options: the list, OR
  - groups: [{ title, options }] a long list split under small headings
  - disabled: the dropdown can't be opened (locked form)
  A long list scrolls inside the dropdown.
*/
export function SelectField({ label, icon, value, options = [], groups, onChange, placeholder = "انتخاب کنید", disabled = false }) {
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

    // a locked dropdown must never stay open
    const isOpen = open && !disabled;

    const everyOption = (groups ? groups.flatMap((group) => group.options) : options).map(normalizeOption);
    const selected = everyOption.find((option) => option.value === value);

    const renderOption = (rawOption) => {
        const option = normalizeOption(rawOption);
        return (
            <li key={option.value} role="option" aria-selected={option.value === value}>
                <button
                    type="button"
                    className={`select-option ${option.value === value ? "select-option-active" : ""}`}
                    onClick={() => {
                        onChange(option.value);
                        setOpen(false);
                    }}
                >
                    {option.hex && <span className="select-swatch" style={{ backgroundColor: option.hex }} />}
                    {option.label}
                </button>
            </li>
        );
    };

    return (
        <div className="field" ref={wrapRef}>
            <FieldLabel icon={icon}>{label}</FieldLabel>
            <div className="relative">
                <button
                    type="button"
                    className="select-btn"
                    aria-haspopup="listbox"
                    aria-expanded={isOpen}
                    disabled={disabled}
                    onClick={() => setOpen((current) => !current)}
                >
                    <span className={`flex min-w-0 items-center gap-2 ${value ? "" : "text-ashen/50"}`}>
                        {selected?.hex && <span className="select-swatch" style={{ backgroundColor: selected.hex }} />}
                        <span className="truncate">{selected?.label ?? (value || placeholder)}</span>
                    </span>
                    {/* image points left when closed, down when open */}
                    <img
                        src={icons.chevronBlack}
                        alt=""
                        className={`h-3 w-3 shrink-0 transition-transform duration-200 ${isOpen ? "-rotate-90" : ""}`}
                    />
                </button>

                {isOpen && (
                    <ul role="listbox" className="select-list">
                        {groups
                            ? groups.flatMap((group) => [
                                  <li key={`group-${group.title}`} role="presentation" className="select-group">
                                      {group.title}
                                  </li>,
                                  ...group.options.map(renderOption),
                              ])
                            : options.map(renderOption)}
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
