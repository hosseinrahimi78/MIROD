import { useState } from "react";
import { ArrowIcon } from "./ArrowIcon";
import "./Listing.css";

export function Pagination({ currentPage, totalPages, onGoTo, maxButtons = 6 }) {
    const [goToPage, setGoToPage] = useState("");

    const numbers = Array.from(
        { length: Math.min(totalPages, maxButtons) },
        (_, index) => index + 1
    );

    const handleSubmit = (event) => {
        event.preventDefault();
        const target = Number(goToPage);

        if (Number.isInteger(target) && target >= 1 && target <= totalPages) {
            onGoTo(target);
            setGoToPage("");
        }
    };

    return (
        <nav dir="ltr" aria-label="صفحه‌بندی محصولات" className="pagination">
            <button
                type="button"
                onClick={() => onGoTo(currentPage - 1)}
                disabled={currentPage === 1}
                aria-label="صفحه قبل"
                className="page-arrow"
            >
                <ArrowIcon direction="down" />
            </button>

            {numbers.map((number) => (
                <button
                    type="button"
                    key={number}
                    onClick={() => onGoTo(number)}
                    aria-current={currentPage === number ? "page" : undefined}
                    className={`page-num ${currentPage === number ? "page-num-active" : ""}`}
                >
                    {number}
                </button>
            ))}

            {totalPages > maxButtons && (
                <>
                    <span>...</span>
                    <button
                        type="button"
                        onClick={() => onGoTo(totalPages)}
                        className="page-num"
                    >
                        {totalPages}
                    </button>
                </>
            )}

            <button
                type="button"
                onClick={() => onGoTo(currentPage + 1)}
                disabled={currentPage === totalPages}
                aria-label="صفحه بعد"
                className="page-arrow"
            >
                <ArrowIcon direction="up" />
            </button>

            <form className="page-form" onSubmit={handleSubmit}>
                <label htmlFor="go-to-page" dir="rtl">
                    برو به صفحه:
                </label>
                <input
                    id="go-to-page"
                    type="number"
                    min="1"
                    max={totalPages}
                    value={goToPage}
                    onChange={(event) => setGoToPage(event.target.value)}
                    className="page-input"
                />
                <button type="submit" className="page-submit">
                    برو
                </button>
            </form>
        </nav>
    );
}
