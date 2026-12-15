import { useState } from "react";
import { ArrowIcon } from "./ArrowIcon";
import { ClearFiltersButton } from "./ClearFiltersButton";
import { Collapse } from "./Collapse";
import { FilterDropdown } from "./FilterDropdown";
import "./Listing.css";

/*
  Props
  - filters: [{ name, title, field, options, className?, allLabel?, allowDeselect?, multi? }]
  - values:  { [name]: selectedValue }   (an array for the filters with multi: true)
  - onChange(name, value), onClear()
  - closedDirection: arrow direction when a dropdown is closed ("left" | "down")
  - showClear: show the "clear filters" button (default true)
  - defaultOpenFilters: names of dropdowns that start opened, e.g. ["age"]
  - defaultMobileOpen: the whole filter list starts opened on mobile
  - openFilters / onOpenFiltersChange: optional, to know and control which dropdowns are open
  - customContent: { [filterName]: node } replaces the chips of that dropdown
  - mobileActions: extra buttons in the mobile header row (between the toggle and "clear")
  - children: extra buttons next to "clear filters" on desktop
*/
export function FilterBar({
    filters,
    values,
    onChange,
    onClear,
    closedDirection = "left",
    showClear = true,
    defaultOpenFilters = [],
    defaultMobileOpen = false,
    openFilters,
    onOpenFiltersChange,
    customContent,
    mobileActions,
    children,
}) {
    const [mobileOpen, setMobileOpen] = useState(defaultMobileOpen);
    const [internalOpen, setInternalOpen] = useState(defaultOpenFilters);
    const open = openFilters ?? internalOpen;
    const setOpen = onOpenFiltersChange ?? setInternalOpen;

    const toggleFilter = (name) =>
        setOpen((current) =>
            current.includes(name)
                ? current.filter((item) => item !== name)
                : [...current, name]
        );

    // true while at least one filter has a value
    const hasFilters = Object.values(values).some((v) => (Array.isArray(v) ? v.length > 0 : Boolean(v)));

    const handleClear = () => {
        onClear();
        setOpen([]);
    };

    return (
        <section className="listing-panel">
            {/* Mobile header */}
            <div className="flex items-center justify-between gap-2 md:hidden">
                <button
                    type="button"
                    onClick={() => setMobileOpen((current) => !current)}
                    aria-expanded={mobileOpen}
                    aria-controls="mobile-filters"
                    className="mobile-toggle"
                >
                    <span aria-hidden="true">☷</span>
                    فیلتر ها
                    <ArrowIcon direction={mobileOpen ? "up" : "down"} />
                </button>
                {mobileActions}
                {showClear && <ClearFiltersButton onClick={handleClear} active={hasFilters} />}
            </div>

            {/* Filters row: dropdowns on one side, actions pinned to the top */}
            <div className="md:flex md:items-start md:gap-6">
                <Collapse
                    open={mobileOpen}
                    id="mobile-filters"
                    className="smooth-collapse-md-open md:min-w-0 md:flex-1"
                >
                    <div className="filter-list">
                        {filters.map((filter) => (
                            <FilterDropdown
                                key={filter.name}
                                name={filter.name}
                                title={filter.title}
                                options={filter.options}
                                value={values[filter.name]}
                                open={open.includes(filter.name)}
                                onToggle={() => toggleFilter(filter.name)}
                                onChange={(value) => onChange(filter.name, value)}
                                allLabel={filter.allLabel}
                                allowDeselect={filter.allowDeselect}
                                multi={filter.multi}
                                closedDirection={closedDirection}
                                className={filter.className}
                            >
                                {customContent?.[filter.name]}
                            </FilterDropdown>
                        ))}
                    </div>
                </Collapse>

                {(showClear || children) && (
                    <div className="filter-actions">
                        {showClear && <ClearFiltersButton onClick={handleClear} active={hasFilters} />}
                        {children}
                    </div>
                )}
            </div>
        </section>
    );
}
