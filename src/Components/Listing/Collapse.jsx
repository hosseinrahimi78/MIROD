import "./Listing.css";

export function Collapse({ open, id, className = "", children }) {
    return (
        <div id={id} data-open={open} className={`smooth-collapse ${className}`}>
            <div className="smooth-collapse-inner">{children}</div>
        </div>
    );
}
