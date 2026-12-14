// Reads the products that the admin added (saved in the backend database).
const API = import.meta.env.VITE_API_URL ?? "";

// Returns the products in the same shape as the dummy ones in data/buildItems.js
export async function fetchBuildProducts() {
    const response = await fetch(`${API}/api/products`);
    if (!response.ok) throw new Error("could not load the products");
    const products = await response.json();

    return products.map((product) => ({
        ...product,
        id: `db-${product.id}`, // so it can never be the same id as a dummy item (1, 2, 3 ...)
        image: `${API}${product.image}`,
        fit: "cover", // the photo fills the card, only the middle is shown
        mediaClass: "bg-[#e9e5dc]",
        favoritable: false, // single items can't be added to favorites (no heart)
    }));
}
