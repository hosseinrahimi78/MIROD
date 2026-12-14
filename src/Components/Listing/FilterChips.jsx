import "./Listing.css";

/*
  allLabel: text of the "all" chip. Pass null for no "all" chip.
  allowDeselect: clicking the selected chip again clears it (only needed when there is no "all" chip).
*/
export function FilterChips({ value, options, onChange, allLabel = "همه", allowDeselect = false }) {
    const hasAll = allLabel !== null;
    const items = hasAll ? [allLabel, ...options] : options;

    return (
        <div className="filter-chips">
            {items.map((option) => {
                const isAll = hasAll && option === allLabel;
                const selected = isAll ? value === "" : value === option;

                return (
                    <button
                        type="button"
                        key={option}
                        aria-pressed={selected}
                        onClick={() => onChange(isAll || (allowDeselect && selected) ? "" : option)}
                        className={`chip ${selected ? "chip-active" : "chip-idle"}`}
                    >
                        {option}
                    </button>
                );
            })}
        </div>
    );
}
