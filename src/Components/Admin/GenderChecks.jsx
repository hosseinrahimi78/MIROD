import { genderOptions } from "../../data/buildFilters";
import { CheckGroup } from "./CheckGroup";

// The gender of the item: tick one of them, or both (unisex).
export function GenderChecks(props) {
    return <CheckGroup label="جنسیت" options={genderOptions} {...props} />;
}
