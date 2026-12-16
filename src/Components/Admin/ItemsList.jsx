import { deleteProduct, fetchProductsPage } from "../../api/adminApi";
import { seasons as allSeasons } from "../../data/buildFilters";
import { formatPrice } from "../OutfitShop/format";
import { AdminList } from "./AdminList";

// "https://www.zara.com/ir/page" -> "zara.com" (the list only needs the main address of the shop)
const hostOf = (address) => {
    if (!address) return "";
    try {
        return new URL(address.includes("://") ? address : `https://${address}`).hostname.replace(/^www\./, "");
    } catch {
        return address;
    }
};

const join = (value) => [value].flat().filter(Boolean).join("، ");
// "all seasons" is saved as the four seasons + چهارفصل
const seasonsText = (list = []) => (allSeasons.every((season) => list.includes(season)) ? "چهارفصل" : join(list));

function Tier({ label, tier }) {
    const site = hostOf(tier?.site);
    const price = tier?.price != null ? formatPrice(tier.price) : "";
    return (
        <p className="admin-row-parts">
            <span className="admin-row-label">{label}:</span>
            <span dir="ltr">{site || "—"}</span>
            <span>{price || "—"}</span>
        </p>
    );
}

function ItemBody({ item }) {
    return (
        <>
            <p className="admin-row-name">{item.name}</p>
            <p>{[item.subCategory, item.style].filter(Boolean).join(" | ")}</p>
            <p className="admin-row-parts">
                <span>{join(item.gender) || "—"}</span>
                <span>{join(item.age)}</span>
                <span>{seasonsText(item.season)}</span>
            </p>
            <Tier label="اقتصادی" tier={item.prices?.economic} />
            <Tier label="لوکس و برند" tier={item.prices?.luxury} />
        </>
    );
}

// The list of the single items in the database (newest first). reloadToken: changes when an item was added.
export function ItemsList({ reloadToken }) {
    return (
        <AdminList
            title="لیست آیتم ها"
            countLabel="تعداد کل آیتم ها"
            searchPlaceholder="جستجو..."
            emptyText="هنوز آیتمی اضافه نشده است."
            fetchPage={fetchProductsPage}
            onDelete={deleteProduct}
            renderBody={(item) => <ItemBody item={item} />}
            fit="contain"
            reloadToken={reloadToken}
            className="xl:min-h-[1589px]"
        />
    );
}
