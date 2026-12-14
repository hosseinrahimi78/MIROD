import { useId, useState } from "react";
import { ArrowIcon } from "../Listing/ArrowIcon";
import { Collapse } from "../Listing/Collapse";
import "./Build.css";

// options can be plain strings or { value, label, hex } (colors)
const normalize = (option) => (typeof option === "string" ? { value: option, label: option } : option);

function CheckRow({ label, checked, onToggle }) {
    return (
        <button type="button" role="checkbox" aria-checked={checked} onClick={onToggle} className="check-row">
            <span className={`check-box ${checked ? "check-box-on" : ""}`}>
                {checked && (
                    <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 8.5l3.2 3L13 4.5" />
                    </svg>
                )}
            </span>
            <span>{label}</span>
        </button>
    );
}

function Swatch({ option, selected, onToggle }) {
    return (
        <button
            type="button"
            aria-pressed={selected}
            aria-label={option.label}
            onClick={onToggle}
            style={{ backgroundColor: option.hex }}
            className={`swatch ${selected ? "swatch-on" : ""}`}
        />
    );
}
function OptionList({ group, selected, onToggle, onlySelected = false }) {
    const options = group.options.map(normalize).filter((o) => !onlySelected || selected.includes(o.value));

    if (group.type === "colors") {
        return (
            <div className="swatch-row">
                {options.map((option) => (
                    <Swatch key={option.value} option={option} selected={selected.includes(option.value)} onToggle={() => onToggle(option.value)} />
                ))}
            </div>
        );
    }

    return (
        <div className="check-list">
            {options.map((option) => (
                <CheckRow key={option.value} label={option.label} checked={selected.includes(option.value)} onToggle={() => onToggle(option.value)} />
            ))}
        </div>
    );
}

export function GroupedChecklist({ groups, values, onChange }) {
    const baseId = useId();
    const [open, setOpen] = useState([]);

    const toggleOpen = (key) =>
        setOpen((current) => (current.includes(key) ? current.filter((k) => k !== key) : [...current, key]));

    const toggleValue = (key, value) => {
        const current = values[key] ?? [];
        onChange(key, current.includes(value) ? current.filter((v) => v !== value) : [...current, value]);
    };

    return (
        <div>
            {groups.map((group) => {
                const selected = values[group.key] ?? [];
                const isOpen = open.includes(group.key);
                const panelId = `${baseId}-${group.key}`;

                return (
                    <section key={group.key} className={`accordion ${group.strongDivider ? "accordion-strong" : ""}`}>
                        <button type="button" className="accordion-head" aria-expanded={isOpen} aria-controls={panelId} onClick={() => toggleOpen(group.key)}>
                            <span>{group.title}</span>
                            <ArrowIcon direction={isOpen ? "down" : "left"} />
                        </button>

                        {!isOpen && selected.length > 0 && (
                            <div className="accordion-selected">
                                <OptionList group={group} selected={selected} onToggle={(v) => toggleValue(group.key, v)} onlySelected />
                            </div>
                        )}

                        <Collapse open={isOpen} id={panelId}>
                            <OptionList group={group} selected={selected} onToggle={(v) => toggleValue(group.key, v)} />
                        </Collapse>
                    </section>
                );
            })}
        </div>
    );
}
