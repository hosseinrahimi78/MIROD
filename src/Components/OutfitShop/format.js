export const formatPrice = (price) => `${price.toLocaleString("en-US")} تومان`;

export const sumPrices = (options) =>
    options.reduce((total, option) => total + option.price, 0);
