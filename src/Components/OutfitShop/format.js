export function formatPrice(price) {
    const value = Number(price);
    if (!Number.isFinite(value) || value <= 0) return "ثبت نشده";
    return `${new Intl.NumberFormat("fa-IR").format(value)} تومان`;
}

export function sumPrices(options) {
    return options.reduce((total, option) => {
        const price = Number(option?.price);
        return total + (Number.isFinite(price) && price > 0 ? price : 0);
    }, 0);
}

export function getPurchaseUrl(option) {
    const address = option?.page || option?.site || option?.store;
    if (!address) return null;
    return /^https?:\/\//i.test(address) ? address : `https://${address}`;
}
