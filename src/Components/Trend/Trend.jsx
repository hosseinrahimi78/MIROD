import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { ProductCard } from "../Listing/ProductCard";
import { fetchStyles } from "../../api/stylesApi";
import "../../General.css";

function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5 md:h-4 md:w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M19 12H5M12 19l-7-7 7-7" />
    </svg>
  );
}

// The home page shows the five most recently published styles from the database.
export function Trend({ title = "ست های ترند روز", items: customItems, moreTo = "/trends" }) {
  const [styles, setStyles] = useState([]);
  const [loading, setLoading] = useState(!customItems);
  const [loadError, setLoadError] = useState(false);
  const [active, setActive] = useState(0);
  const [liked, setLiked] = useState([]);
  const sliderRef = useRef(null);

  useEffect(() => {
    if (customItems) return;

    let cancelled = false;

    async function loadLatestStyles() {
      try {
        const latestStyles = await fetchStyles();
        if (!cancelled) {
          // The API returns published styles newest first.
          setStyles(latestStyles.slice(0, 5));
          setLoadError(false);
        }
      } catch (error) {
        console.error("Could not load the latest styles:", error);
        if (!cancelled) setLoadError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadLatestStyles();
    return () => {
      cancelled = true;
    };
  }, [customItems]);

  const displayedItems = customItems ?? styles;

  useEffect(() => {
    const slider = sliderRef.current;
    if (!slider || displayedItems.length === 0) return;

    const cards = slider.querySelectorAll("[data-index]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(Number(entry.target.dataset.index));
          }
        });
      },
      { root: slider, threshold: 0.6 }
    );

    cards.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [displayedItems]);

  function toggleLike(id) {
    setLiked((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  return (
    <section dir="rtl" className="px-4 py-6 md:px-12">
      <div className="md:border-y md:border-gray-200 md:py-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-titr text-2xl md:text-xl">{title}</h2>
          <Link
            to={moreTo}
            className="flex items-center gap-1 font-nazanin text-base text-ashen md:text-xs"
          >
            مشاهده همه
            <ArrowIcon />
          </Link>
        </div>

        {loading ? (
          <p className="py-8 text-center font-nazanin text-gray-500">در حال بارگذاری استایل‌ها...</p>
        ) : loadError ? (
          <p className="py-8 text-center font-nazanin text-gray-500">بارگذاری استایل‌ها با مشکل مواجه شد.</p>
        ) : displayedItems.length === 0 ? (
          <p className="py-8 text-center font-nazanin text-gray-500">هنوز استایل جدیدی منتشر نشده است.</p>
        ) : (
          <>
            <div
              ref={sliderRef}
              className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4 [scrollbar-width:none] md:grid md:grid-cols-5 md:gap-3 md:overflow-visible md:pb-0"
            >
              {displayedItems.map((item, i) => (
                <div key={item.id} data-index={i} className="w-44 shrink-0 snap-start md:w-auto">
                  <ProductCard
                    product={item}
                    favorite={liked.includes(item.id)}
                    onToggleFavorite={toggleLike}
                    href={item.href || `/outfit/${item.id}`}
                  />
                </div>
              ))}
            </div>

            <div className="mt-3 flex justify-center gap-3 md:hidden">
              {displayedItems.map((item, i) => (
                <button
                  key={item.id}
                  aria-label={`کارت ${i + 1}`}
                  onClick={() =>
                    sliderRef.current.children[i].scrollIntoView({
                      behavior: "smooth",
                      inline: "start",
                      block: "nearest",
                    })
                  }
                  className={`h-2.5 w-2.5 rounded-full ${
                    i === active ? "bg-ashen" : "bg-gray-300"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
