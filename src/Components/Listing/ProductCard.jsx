import { Link } from "react-router";
import "./Listing.css";

function HeartIcon({ filled }) {
    return (
        <svg
            viewBox="0 0 24 24"
            className="h-3.5 w-3.5"
            fill={filled ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 5 6.4 5c2 0 3.7 1.1 5.6 3 1.9-1.9 3.6-3 5.6-3C21 5 23.1 8.4 21.6 11.8 19.5 16.4 12 21 12 21z" />
        </svg>
    );
}

const fitClass = {
    cover: "object-cover object-top", // fills the box, keeps heads (people photos)
    contain: "object-contain object-center", // shows the whole item (shoes, belts...)
};

/*
  product: { id, name, image, subtitle }
  fit: "cover" | "contain"
  mediaClass: extra classes for the photo area, e.g. a different background color
  selected / onSelect: optional. Pass onSelect to make the whole card pickable
                       (used on the "build your style" page).
  href: optional. Makes the whole card a link to that page.
  showHeart: false hides the favorite button (single items can't be favorited).
*/
export function ProductCard({
    product,
    favorite,
    onToggleFavorite,
    fit = "cover",
    mediaClass = "",
    selected = false,
    onSelect,
    href,
    showHeart = true,
}) {
    const selectable = typeof onSelect === "function";

    return (
        <article
            className={`product-card ${selectable ? "product-card-selectable" : ""} ${selected ? "product-card-selected" : ""}`}
            onClick={selectable ? () => onSelect(product.id) : undefined}
        >
            {/* keyboard + screen reader access for the pickable card (Tab, then Space) */}
            {selectable && (
                <input
                    type="checkbox"
                    className="sr-only"
                    checked={selected}
                    readOnly
                    aria-label={`انتخاب ${product.name}`}
                />
            )}

            <div className={`product-media ${mediaClass}`}>
                <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    className={`product-img ${fitClass[fit] ?? fitClass.cover}`}
                />

                {selected && (
                    <span className="select-badge" aria-hidden="true">
                        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 8.5l3.2 3L13 4.5" />
                        </svg>
                    </span>
                )}

                {showHeart && (
                    <button
                        type="button"
                        aria-label={
                            favorite ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"
                        }
                        aria-pressed={favorite}
                        onClick={(event) => {
                            event.stopPropagation(); // the heart must not select the card
                            onToggleFavorite(product.id);
                        }}
                        className={`heart-btn ${favorite ? "heart-btn-active" : ""}`}
                    >
                        <HeartIcon filled={favorite} />
                    </button>
                )}
            </div>

            <h2 className="product-title">
                {href ? (
                    // the ::after stretches the link over the whole card; the heart sits above it (z-10)
                    <Link to={href} className="after:absolute after:inset-0 after:content-['']">
                        {product.name}
                    </Link>
                ) : (
                    product.name
                )}
            </h2>
            <p className="product-meta">{product.subtitle}</p>
        </article>
    );
}
