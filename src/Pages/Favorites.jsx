import { useEffect, useState } from "react";
import { EmptyFavorites } from "../Components/Favorites/EmptyFavorites";
import { Pagination } from "../Components/Listing/Pagination";
import { ProductGrid } from "../Components/Listing/ProductGrid";
import { useListing } from "../Components/Listing/useListing";
import { fetchFavorites, removeFavorite } from "../data/favorites";
import "../Components/Listing/Listing.css";

export function Favorites() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    // load the favorites (dummy data for now, see data/favorites.js)
    useEffect(() => {
        let cancelled = false;
        fetchFavorites().then((data) => {
            if (cancelled) return;
            setItems(data);
            setLoading(false);
        });
        return () => { cancelled = true; };
    }, []);

    // newest first. No filter menu on this page: the hook only gives us pagination.
    const sorted = [...items].sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt));
    const listing = useListing(sorted, [], 15);

    // clicking a filled heart removes the item from the list
    const handleRemove = (id) => {
        setItems((current) => current.filter((item) => item.id !== id));
        removeFavorite(id);
    };

    if (loading) {
        return <main dir="rtl" className="listing-page"><p className="listing-empty">در حال بارگذاری...</p></main>;
    }

    if (items.length === 0) {
        return <main dir="rtl" className="listing-page"><EmptyFavorites /></main>;
    }

    return (
        <main dir="rtl" className="listing-page">
            <ProductGrid
                products={listing.visible}
                favorites={items.map((item) => item.id)}
                onToggleFavorite={handleRemove}
                getHref={() => "/outfit"}
            />

            {listing.totalPages > 1 && (
                <Pagination currentPage={listing.currentPage} totalPages={listing.totalPages} onGoTo={listing.goTo} />
            )}
        </main>
    );
}
