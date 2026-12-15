import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { fetchStyles } from "../api/stylesApi";
import { FilterBar } from "../Components/Listing/FilterBar";
import { Pagination } from "../Components/Listing/Pagination";
import { ProductGrid } from "../Components/Listing/ProductGrid";
import { useListing } from "../Components/Listing/useListing";
import { ageOptions, products, styleFilters } from "../data/styleProducts";
import "../Components/Listing/Listing.css";

// /trends                        -> everything
// /trends?age=کودک                -> opens with the age filter already set
// /trends?age=کودک,نوجوان         -> several ages (used by the home page button)
// (all three ages = no age filter, the same as "همه")
export function ProductListing() {
    const [searchParams] = useSearchParams();
    const wanted = (searchParams.get("age") ?? "").split(",").map((age) => age.trim());
    const valid = ageOptions.filter((age) => wanted.includes(age)); // also removes unknown words and duplicates
    const initialAges = valid.length === ageOptions.length ? [] : valid;

    // key: when the address changes, the page starts again with the new starting filter
    return <ListingContent key={initialAges.join(",")} initialAges={initialAges} />;
}

function ListingContent({ initialAges }) {
    const [addedStyles, setAddedStyles] = useState([]); // styles the admin kept (from the backend)
    const listing = useListing([...addedStyles, ...products], styleFilters, 15, initialAges.length ? { age: initialAges } : {});

    useEffect(() => {
        let cancelled = false;
        fetchStyles()
            .then((styles) => !cancelled && setAddedStyles(styles))
            .catch(() => {}); // backend is off: the page just shows the dummy styles
        return () => { cancelled = true; };
    }, []);

    return (
        <main dir="rtl" className="listing-page">
            <FilterBar
                filters={styleFilters}
                values={listing.values}
                onChange={listing.setFilter}
                onClear={listing.clearFilters}
                // when a filter comes preselected, show it so the user sees what is applied
                defaultOpenFilters={initialAges.length ? ["age"] : []}
                defaultMobileOpen={initialAges.length > 0}
            />

            <ProductGrid
                products={listing.visible}
                favorites={listing.favorites}
                onToggleFavorite={listing.toggleFavorite}
                getHref={(product) => product.href ?? "/outfit"}
            />

            <Pagination
                currentPage={listing.currentPage}
                totalPages={listing.totalPages}
                onGoTo={listing.goTo}
            />
        </main>
    );
}
