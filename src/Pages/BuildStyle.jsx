import { AiProfileGate } from "../Components/Auth/AiProfileGate";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { GroupedChecklist } from "../Components/Build/GroupedChecklist";
import { FilterBar } from "../Components/Listing/FilterBar";
import { Pagination } from "../Components/Listing/Pagination";
import { ProductGrid } from "../Components/Listing/ProductGrid";
import { useListing } from "../Components/Listing/useListing";
import { barFilters, detailGroups, listingFilters } from "../data/buildFilters";
import { fetchBuildProducts } from "../api/productsApi";
import { buildItems } from "../data/buildItems";
import "../Components/Listing/Listing.css";
import "../Components/Build/Build.css";

function BuildStyleContent() {
    const navigate = useNavigate();
    const [addedItems, setAddedItems] = useState([]); // products the admin added (from the backend)
    const listing = useListing([...addedItems, ...buildItems], listingFilters, 15);
    const [openFilters, setOpenFilters] = useState([]);
    const [selected, setSelected] = useState([]); // ids of the clothes the user picked

    useEffect(() => {
        let cancelled = false;
        fetchBuildProducts()
            .then((items) => !cancelled && setAddedItems(items))
            .catch(() => {}); // backend is off: the page just shows the dummy items
        return () => { cancelled = true; };
    }, []);

    const detailOpen = openFilters.includes("detail");

    const toggleSelect = (id) =>
        setSelected((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]));

    const handleBuild = () => {
        // TODO: send `selected` to the AI that builds the style.
        // For now it just opens the outfit page, as if the style was made.
        navigate("/outfit", { state: { itemIds: selected } });
    };

    const buildButton = (
        <button type="button" className="build-btn" disabled={selected.length === 0} onClick={handleBuild}>
            ساخت استایل
        </button>
    );

    // the same checklist is used inside the filter box (mobile) and in the sidebar (desktop)
    const checklist = (
        <GroupedChecklist groups={detailGroups} values={listing.values} onChange={listing.setFilter} />
    );

    return (
        <main dir="rtl" className="listing-page">
            <FilterBar
                filters={barFilters}
                values={listing.values}
                onChange={listing.setFilter}
                onClear={listing.clearFilters}
                openFilters={openFilters}
                onOpenFiltersChange={setOpenFilters}
                customContent={{ detail: <div className="detail-box">{checklist}</div> }}
                mobileActions={buildButton}
            >
                {buildButton}
            </FilterBar>

            <div className="md:flex md:items-start md:gap-6">
                {detailOpen && <aside className="detail-sidebar">{checklist}</aside>}

                <div className="min-w-0 flex-1">
                    <ProductGrid
                        products={listing.visible}
                        favorites={listing.favorites}
                        onToggleFavorite={listing.toggleFavorite}
                        selectedIds={selected}
                        onSelect={toggleSelect}
                        className={detailOpen ? "lg:grid-cols-3 xl:grid-cols-4" : ""}
                    />

                    {listing.totalPages > 1 && (
                        <Pagination currentPage={listing.currentPage} totalPages={listing.totalPages} onGoTo={listing.goTo} />
                    )}
                </div>
            </div>
        </main>
    );
}

export function BuildStyle() {
    return <AiProfileGate><BuildStyleContent /></AiProfileGate>;
}
