import { ageOptions } from "../../data/buildFilters";
import { CheckGroup } from "./CheckGroup";

// The age group of the item: tick one or more (e.g. a hoodie that fits teenagers AND adults).
// "create style" only uses an item for the age groups that are ticked here.
export function AgeChecks(props) {
    return <CheckGroup label="رده سنی" options={ageOptions} {...props} />;
}
