// Generated recommendations live only in this module's memory. They are never
// written to localStorage, sessionStorage, the database or the server uploads.
let styles = [];

function releasePreviewUrls(items = []) {
    for (const item of items) {
        const url = item?.image;
        if (typeof url === "string" && url.startsWith("blob:")) {
            try { URL.revokeObjectURL(url); } catch { /* browser may already have released it */ }
        }
    }
}

export function setTransientStyles(nextStyles) {
    clearTransientStyles();
    styles = Array.isArray(nextStyles) ? nextStyles : [];
}

export function getTransientStyles() {
    return styles;
}

export function getTransientStyle(id) {
    return styles.find((style) => style.id === id) ?? null;
}

export function clearTransientStyles() {
    for (const style of styles) releasePreviewUrls(style.items);
    styles = [];
}
