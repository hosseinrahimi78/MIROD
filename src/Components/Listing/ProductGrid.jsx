import { ProductCard } from "./ProductCard";
import "./Listing.css";

/*
  className: extra classes for the grid (e.g. fewer columns when a sidebar is open)
  selectedIds / onSelect: optional, make the cards pickable
  getHref(product): optional, returns the page a card opens, e.g. () => "/outfit"
  A product can bring its own `fit` and `mediaClass` (sets vs single items),
  and `favoritable: false` hides its heart (single items can't be favorited).
*/
export function ProductGrid({
    products,
    favorites,
    onToggleFavorite,
    fit,
    mediaClass,
    className = "",
    selectedIds,
    onSelect,
    getHref,
    emptyText = "محصولی با این فیلترها پیدا نشد.",
}) {
    if (products.length === 0) {
        return <p className="listing-empty">{emptyText}</p>;
    }

    return (
        <section className={`listing-grid ${className}`}>
            {products.map((product) => (
                <ProductCard
                    key={product.id}
                    product={product}
                    favorite={favorites.includes(product.id)}
                    onToggleFavorite={onToggleFavorite}
                    // a style also has a "fit" of its own (the clothing fit: معمولی / آزاد), so only the
                    // two picture words count here, otherwise the photo gets stretched into the card
                    fit={["cover", "contain"].includes(product.fit) ? product.fit : fit}
                    mediaClass={product.mediaClass ?? mediaClass}
                    selected={selectedIds?.includes(product.id)}
                    onSelect={onSelect}
                    href={getHref?.(product)}
                    showHeart={product.favoritable ?? true}
                />
            ))}
        </section>
    );
}
