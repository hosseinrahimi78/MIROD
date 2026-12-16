// The small line icons of the admin panel (drawn here so they are sharp at any size and use the brown of the site).
const base = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };

// the person of the "add item" cards
export const UserIcon = (props) => (
    <svg viewBox="0 0 36 42" strokeWidth="2.6" {...base} {...props}>
        <circle cx="18" cy="11" r="8.5" />
        <path d="M2.5 40.5v-3c0-6 4.5-10 11-10h9c6.5 0 11 4 11 10v3z" />
    </svg>
);

// the t-shirt of the two lists
export const ShirtIcon = (props) => (
    <svg viewBox="0 0 48 48" strokeWidth="2.4" {...base} {...props}>
        <path d="M17 5 4 12l4.5 11 6-2.2V43h19V20.8l6 2.2L44 12 31 5c-1 3.3-3.8 5.2-7 5.2S18 8.300 17 5z" />
    </svg>
);

// the big x that deletes a row
export const CloseIcon = (props) => (
    <svg viewBox="0 0 44 44" strokeWidth="4.4" {...base} {...props}>
        <path d="M4 4l36 36M40 4 4 40" />
    </svg>
);

export const SearchIcon = (props) => (
    <svg viewBox="0 0 24 24" strokeWidth="2" {...base} {...props}>
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m15.5 15.5 5 5" />
    </svg>
);
