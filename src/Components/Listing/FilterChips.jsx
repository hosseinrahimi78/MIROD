import "./Listing.css";

/*
  allLabel: text of the "all" chip. Pass null for no "all" chip.
  allowDeselect: clicking the selected chip again clears it (only needed when there is no "all" chip).
  multi: several chips can be selected, `value` is an array.
         - "all" is active exactly when nothing else is selected
         - clicking "all" unselects every other chip
         - selecting every chip one by one jumps back to "all" (same meaning, so it is cleaner)
*/
export function FilterChips({ value, options, onChange, allLabel = "همه", allowDeselect = false, multi = false }) {
    const hasAll = allLabel !== null;
    const items = hasAll ? [allLabel, ...options] : options;
    const selectedList = multi ? (Array.isArray(value) ? value : []) : [];

    const handleClick = (option, isAll, selected) => {
        if (!multi) {
            onChange(isAll || (allowDeselect && selected) ? "" : option);
            return;
        }
        if (isAll) {
            onChange([]);
            return;
        }
        const next = selected ? selectedList.filter((item) => item !== option) : [...selectedList, option];
        onChange(hasAll && next.length === options.length ? [] : next);
    };

    return (
        <div className="filter-chips">
            {items.map((option) => {
                const isAll = hasAll && option === allLabel;
                const selected = multi
                    ? isAll
                        ? selectedList.length === 0
                        : selectedList.includes(option)
                    : isAll
                        ? value === ""
                        : value === option;

                return (
                    <button
                        type="button"
                        key={option}
                        aria-pressed={selected}
                        onClick={() => handleClick(option, isAll, selected)}
                        className={`chip ${selected ? "chip-active" : "chip-idle"}`}
                    >
                        {option}
                    </button>
                );
            })}
        </div>
    );
}
