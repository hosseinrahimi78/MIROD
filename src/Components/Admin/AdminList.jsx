import { useCallback, useEffect, useRef, useState } from "react";
import { isGone } from "../../api/adminApi";
import { CloseIcon, SearchIcon, ShirtIcon } from "./AdminIcons";
import "./Admin.css";

/*
  A scrollable list of the admin panel (the list of items, the list of styles).

  What it does so that a LONG list (hundreds of items) stays fast and safe:
  - it asks the backend for 30 items at a time and asks for the next 30 when the admin scrolls near the end,
    so only a few DOM rows and a few pictures exist (and the pictures are small copies, loading="lazy")
  - the search box searches in the backend (not only in the loaded rows) and waits until the admin stops typing
  - an answer that arrives late (an old search, an old page) is thrown away
  - delete needs two clicks (x, then "حذف"), a row can't be deleted twice, a failed delete says why
    and the row stays; a row that is already gone (deleted in another tab) just disappears
  - a failed load shows the reason and a retry button, an empty list says it is empty

  Props:
    title, countLabel ("تعداد کل آیتم ها"), searchPlaceholder, emptyText
    fetchPage({ before, q }) -> { total, items, hasMore }
    onDelete(id)             -> deletes in the backend
    renderBody(item)         -> the text lines of a row
    fit: "contain" | "cover" -> how the picture fills its box
    reloadToken: when this number changes the list starts again from the newest (after something was added)
    className: the minimum height of the card (see AdminPanel)
*/
const PAUSE_AFTER_TYPING = 350; // ms

function Thumb({ item, fit }) {
    const [src, setSrc] = useState(item.thumbUrl);
    // if the small copy can't be loaded, use the original picture
    return (
        <img
            src={src}
            alt=""
            loading="lazy"
            decoding="async"
            className={fit === "cover" ? "object-cover" : "object-contain"}
            onError={() => setSrc((current) => (current === item.imageUrl ? current : item.imageUrl))}
        />
    );
}

export function AdminList({ title, countLabel, searchPlaceholder, emptyText, fetchPage, onDelete, renderBody, fit = "contain", reloadToken = 0, className = "" }) {
    const [list, setList] = useState({ items: [], total: 0, hasMore: false });
    const [status, setStatus] = useState("loading"); // loading | more | idle | error
    const [error, setError] = useState("");
    const [text, setText] = useState(""); // what is typed
    const [query, setQuery] = useState(""); // what is searched (after the pause)
    const [confirmId, setConfirmId] = useState(null); // the row that waits for "حذف"
    const [deletingId, setDeletingId] = useState(null);
    const [rowErrors, setRowErrors] = useState({});

    const latest = useRef(0); // only the newest request may change the screen
    const box = useRef(null);

    const load = useCallback(
        async (before) => {
            const mine = ++latest.current;
            setStatus(before ? "more" : "loading");
            setError("");
            if (!before) setList({ items: [], total: 0, hasMore: false });
            try {
                const page = await fetchPage({ before, q: query });
                if (mine !== latest.current) return;
                setList((current) => ({
                    items: before ? [...current.items, ...page.items] : page.items,
                    total: page.total,
                    hasMore: page.hasMore,
                }));
                setStatus("idle");
            } catch (failure) {
                if (mine !== latest.current) return;
                setError(failure.message);
                setStatus("error");
            }
        },
        [fetchPage, query]
    );

    // the first page: at the start, when the search changes and when something was added elsewhere on the page
    useEffect(() => {
        load(undefined);
    }, [load, reloadToken]);

    // the search text is used a moment after the admin stops typing
    useEffect(() => {
        const timer = setTimeout(() => setQuery(text.trim()), PAUSE_AFTER_TYPING);
        return () => clearTimeout(timer);
    }, [text]);

    const loadMore = useCallback(() => {
        if (status !== "idle" || !list.hasMore) return;
        load(list.items.at(-1).id);
    }, [status, list, load]);

    // near the end of the scroll box -> the next page
    const handleScroll = (event) => {
        const el = event.currentTarget;
        if (el.scrollHeight - el.scrollTop - el.clientHeight < 400) loadMore();
    };

    // when the rows don't fill the box yet (a big screen, or after deleting rows) there is nothing to scroll: load more by hand
    useEffect(() => {
        const el = box.current;
        if (el && status === "idle" && list.hasMore && el.scrollHeight <= el.clientHeight + 40) loadMore();
    }, [status, list, loadMore]);

    const handleDelete = async (item) => {
        setDeletingId(item.id);
        setRowErrors((current) => ({ ...current, [item.id]: "" }));
        try {
            try {
                await onDelete(item.id);
            } catch (failure) {
                if (!isGone(failure)) throw failure; // already deleted: the aim is reached
            }
            setList((current) => ({
                ...current,
                items: current.items.filter((row) => row.id !== item.id),
                total: Math.max(0, current.total - 1),
            }));
            setConfirmId(null);
        } catch (failure) {
            setRowErrors((current) => ({ ...current, [item.id]: failure.message }));
        } finally {
            setDeletingId(null);
        }
    };

    const searching = query !== "";

    return (
        <section className={`admin-list ${className}`}>
            <div className="admin-list-inner">
                <header className="admin-list-head">
                    <h2 className="admin-card-title">
                        <ShirtIcon className="admin-card-icon !h-12 !w-12" />
                        {title}
                    </h2>
                    <label className="admin-search">
                        <SearchIcon className="h-5 w-5 shrink-0" />
                        <input type="search" value={text} onChange={(event) => setText(event.target.value)} placeholder={searchPlaceholder} aria-label={searchPlaceholder} />
                    </label>
                    <p className="admin-list-count" aria-live="polite">
                        {status === "loading" ? "..." : `${searching ? "تعداد نتیجه ها" : countLabel}: ${list.total}`}
                    </p>
                </header>
                <div className="admin-list-line" />

                <div ref={box} className="admin-list-scroll" onScroll={handleScroll}>
                    {list.items.length > 0 && (
                        <ul className="admin-row-list">
                            {list.items.map((item) => {
                                const confirming = confirmId === item.id;
                                const deleting = deletingId === item.id;
                                return (
                                    <li key={item.id} className={`admin-row ${deleting ? "admin-row-busy" : ""}`}>
                                        <div className="admin-row-thumb">
                                            <Thumb item={item} fit={fit} />
                                        </div>
                                        <div className="admin-row-body">
                                            {renderBody(item)}
                                            {rowErrors[item.id] && (
                                                <p role="alert" className="admin-row-error">
                                                    {rowErrors[item.id]}
                                                </p>
                                            )}
                                        </div>
                                        <div className="admin-row-action">
                                            {confirming ? (
                                                <div className="admin-row-confirm">
                                                    <span>حذف شود؟</span>
                                                    <button type="button" className="admin-chip admin-chip-danger" disabled={deleting} onClick={() => handleDelete(item)}>
                                                        {deleting ? "..." : "حذف"}
                                                    </button>
                                                    <button type="button" className="admin-chip" disabled={deleting} onClick={() => setConfirmId(null)}>
                                                        انصراف
                                                    </button>
                                                </div>
                                            ) : (
                                                <button type="button" className="admin-row-delete" aria-label={`حذف ${item.name}`} onClick={() => setConfirmId(item.id)}>
                                                    <CloseIcon className="h-full w-full" />
                                                </button>
                                            )}
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}

                    {status === "loading" && <p className="admin-list-note">در حال بارگذاری...</p>}
                    {status === "more" && <p className="admin-list-note">در حال بارگذاری بیشتر...</p>}
                    {status === "error" && (
                        <div className="admin-list-note" role="alert">
                            <p className="text-red-700">{error}</p>
                            <button type="button" className="admin-chip mt-3" onClick={() => load(list.items.at(-1)?.id)}>
                                تلاش دوباره
                            </button>
                        </div>
                    )}
                    {status === "idle" && list.items.length === 0 && <p className="admin-list-note">{searching ? "نتیجه‌ای پیدا نشد." : emptyText}</p>}
                </div>
            </div>
        </section>
    );
}
