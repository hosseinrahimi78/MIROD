import { seasons } from "../../data/buildFilters";
import { CheckGroup } from "./CheckGroup";

export function SeasonChecks(props) {
    return <CheckGroup label="فصل" options={seasons} {...props} />;
}
