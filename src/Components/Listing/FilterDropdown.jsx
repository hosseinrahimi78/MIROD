import { ArrowIcon } from "./ArrowIcon";
import { Collapse } from "./Collapse";
import { FilterChips } from "./FilterChips";
import "./Listing.css";

/*
  Normally the opened part shows chips. Pass `children` to show anything else
  (e.g. the long checklist of the "build your style" page).
*/
export function FilterDropdown({
    name,
    title,
    value,
    options,
    open,
    onToggle,
    onChange,
    allLabel,
    allowDeselect,
    multi = false,
    closedDirection = "left",
    className = "",
    children,
}) {
    const panelId = `filter-options-${name}`;

    return (
        <div className={`filter-item ${className}`}>
            <button
                type="button"
                onClick={onToggle}
                aria-expanded={open}
                aria-controls={panelId}
                className="filter-trigger"
            >
                {/* title first = right side in RTL, arrow second = left side */}
                <span>{title}</span>
                <ArrowIcon direction={open ? "down" : closedDirection} />
            </button>

            <Collapse open={open} id={panelId}>
                {children ?? (
                    <FilterChips
                        value={value}
                        options={options}
                        onChange={onChange}
                        allLabel={allLabel}
                        allowDeselect={allowDeselect}
                        multi={multi}
                    />
                )}
            </Collapse>
        </div>
    );
}
