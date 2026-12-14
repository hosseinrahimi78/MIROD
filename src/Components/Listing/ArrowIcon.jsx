import arrowIcon from "../../assets/icons/arrows/chevron-black.png";
import "./Listing.css";
const rotation = {
    left: "rotate-0",
    up: "rotate-90",
    right: "rotate-180",
    down: "-rotate-90",
};
export function ArrowIcon({ direction = "left", className = "" }) {
    return (
        <img
            src={arrowIcon}
            alt=""
            aria-hidden="true"
            className={`arrow ${className} ${rotation[direction]}`}
        />
    );
}
