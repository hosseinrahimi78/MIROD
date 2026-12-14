import "./Listing.css";

// active: true while some filter is selected (the button turns brown)
export function ClearFiltersButton({ onClick, active = false }) {
    return (
        <button type="button" onClick={onClick} className={`clear-btn ${active ? "clear-btn-active" : ""}`}>
            حذف فیلتر ها
            <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M3 6h18" />
                <path d="M8 6V4h8v2" />
                <path d="m19 6-1 14H6L5 6" />
                <path d="M10 11v5M14 11v5" />
            </svg>
        </button>
    );
}
