import { deleteStyle, fetchStylesPage } from "../../api/adminApi";
import { AdminList } from "./AdminList";

function StyleBody({ style }) {
    return (
        <>
            <p className="admin-row-name">{style.name}</p>
            <p className="admin-row-parts">
                <span>
                    <span className="admin-row-label">مناسبت:</span> {style.occasion || "—"}
                </span>
                <span>
                    <span className="admin-row-label">تناسب:</span> {style.fit || "—"}
                </span>
            </p>
            <p className="admin-row-parts">
                <span>{style.category}</span>
                <span>{style.age}</span>
                <span>{style.season}</span>
            </p>
        </>
    );
}

// The list of the styles that are on the Trend page (newest first). reloadToken: changes when a style was added.
export function StylesList({ reloadToken }) {
    return (
        <AdminList
            title="لیست استایل ها"
            countLabel="تعداد کل استایل ها"
            searchPlaceholder="جستجو..."
            emptyText="هنوز استایلی ثبت نشده است."
            fetchPage={fetchStylesPage}
            onDelete={deleteStyle}
            renderBody={(style) => <StyleBody style={style} />}
            fit="cover"
            reloadToken={reloadToken}
            className="xl:min-h-[961px]"
        />
    );
}
