import { useState } from "react";

// multi filters hold an array of chosen values, normal filters hold one string
const emptyValues = (filters) =>
    Object.fromEntries(filters.map((filter) => [filter.name, filter.multi ? [] : ""]));

const toList = (value) => (Array.isArray(value) ? value : value ? [value] : []);

/*
  A product matches when:
  - filters that look at DIFFERENT product fields must all match (AND)
  - filters that look at the SAME field are joined with OR
  - a product field can be a single value or an array (e.g. several seasons)
*/
function matches(product, filters, values) {
    const wanted = {};
    filters.forEach((filter) => {
        const list = toList(values[filter.name]);
        if (list.length) wanted[filter.field] = [...(wanted[filter.field] ?? []), ...list];
    });

    return Object.entries(wanted).every(([field, list]) => {
        const own = product[field];
        return Array.isArray(own) ? own.some((v) => list.includes(v)) : list.includes(own);
    });
}

/*
  Holds all the listing logic (filters, favorites, pagination).
  filters: [{ name, field, multi? }]
  initialValues: optional filters that start selected, e.g. { age: "کودک" }
*/
export function useListing(products, filters, pageSize = 15, initialValues = {}) {
    const [values, setValues] = useState(() => ({ ...emptyValues(filters), ...initialValues }));
    const [favorites, setFavorites] = useState([]);
    const [page, setPage] = useState(1);

    const setFilter = (name, value) => {
        setValues((current) => ({ ...current, [name]: value }));
        setPage(1);
    };

    const clearFilters = () => {
        setValues(emptyValues(filters));
        setPage(1);
    };

    const toggleFavorite = (id) => {
        setFavorites((current) =>
            current.includes(id)
                ? current.filter((favoriteId) => favoriteId !== id)
                : [...current, id]
        );
    };

    const filtered = products.filter((product) => matches(product, filters, values));

    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    const currentPage = Math.min(page, totalPages);
    const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    const goTo = (nextPage) => {
        setPage(Math.max(1, Math.min(totalPages, nextPage)));
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return {
        values,
        setFilter,
        clearFilters,
        favorites,
        toggleFavorite,
        visible,
        currentPage,
        totalPages,
        goTo,
    };
}
