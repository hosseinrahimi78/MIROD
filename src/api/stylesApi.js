// Reads the styles that the admin kept (they are saved in the backend database).
const API = import.meta.env.VITE_API_URL ?? "";

// Old styles in the database can still say پسرانه / دخترانه. The gender filter only has مردانه / زنانه now
// (the age is a separate filter), so the old words are turned into the new ones.
const legacyGender = { "پسرانه": "مردانه", "دخترانه": "زنانه" };

// Returns the styles in the same shape as the dummy ones in data/styleProducts.js
export async function fetchStyles() {
    const response = await fetch(`${API}/api/styles`);
    if (!response.ok) throw new Error("could not load the styles");
    const styles = await response.json();

    return styles.map((style) => ({
        ...style,
        category: legacyGender[style.category] ?? style.category,
        id: `db-${style.id}`, // so it can never be the same id as a dummy style (1, 2, 3 ...)
        image: `${API}${style.image}`,
        href: `/outfit/${style.id}`, // the card opens the outfit page of this style
    }));
}

// One style for the outfit page: the texts and the list of items.
// The first item is always the whole style (the generated picture), then the products it is made of.
export async function fetchStyle(id) {
    const response = await fetch(`${API}/api/styles/${encodeURIComponent(id)}`);
    if (!response.ok) throw new Error("could not load the style");
    const style = await response.json();

    return {
        image: `${API}${style.image}`,
        fit: "cover", // on big screens only the middle of the (wide) picture is shown
        name: style.name,
        summary: style.summary,
        description: style.description,
        tags: style.tags,
        id: style.id,
        items: [
            { id: "set", name: "ست کامل", image: `${API}${style.image}`, fit: "cover" }, // the wide picture fills the small box, only its middle is shown
            ...style.items.map((item) => ({
                id: `product-${item.id}`,
                productId: item.id,
                name: item.name,
                image: `${API}${item.image}`,
                economic: item.prices?.economic,
                luxury: item.prices?.luxury,
            })),
        ],
        // Keep the original product rows available to the shop page.
        shopItems: style.items.map((item) => ({
            id: item.id,
            name: item.name,
            image: `${API}${item.image}`,
            economic: item.prices?.economic,
            luxury: item.prices?.luxury,
        })),
    };
}
