import { AiProfileGate } from "../Components/Auth/AiProfileGate";
import { useEffect, useState } from "react";
import { Pagination } from "../Components/Listing/Pagination";
import { ProductGrid } from "../Components/Listing/ProductGrid";
import { useListing } from "../Components/Listing/useListing";
import { fetchSuggestions } from "../data/suggestions";
import "../Components/Listing/Listing.css";

// All the sets the AI suggested. Opened from the smart-suggestion page.
function SuggestedStylesContent() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        fetchSuggestions().then((data) => {
            if (cancelled) return;
            setItems(data);
            setLoading(false);
        });
        return () => { cancelled = true; };
    }, []);

    // no filters on this page: the hook only gives us favorites + pagination
    const listing = useListing(items, [], 15);

    if (loading) {
        return <main dir="rtl" className="listing-page"><p className="listing-empty">در حال بارگذاری...</p></main>;
    }

    return (
        <main dir="rtl" className="listing-page">
            <ProductGrid
                products={listing.visible}
                favorites={listing.favorites}
                onToggleFavorite={listing.toggleFavorite}
                emptyText="هنوز استایلی پیشنهاد نشده است."
            />

            {listing.totalPages > 1 && (
                <Pagination currentPage={listing.currentPage} totalPages={listing.totalPages} onGoTo={listing.goTo} />
            )}
        </main>
    );
}

export function SuggestedStyles() {
    return <AiProfileGate><SuggestedStylesContent /></AiProfileGate>;
}
