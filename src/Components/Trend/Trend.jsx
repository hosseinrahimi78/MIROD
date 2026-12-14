import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { ProductCard } from "../Listing/ProductCard";
import trend1 from "../../assets/images/trends/trend1.png";
import trend2 from "../../assets/images/trends/trend2.png";
import trend3 from "../../assets/images/trends/trend3.png";
import trend4 from "../../assets/images/trends/trend4.png";
import trend5 from "../../assets/images/trends/trend5.png";
import "../../General.css";

// item = { id, name, image, subtitle }  (the same shape the trends page cards use)
const make = (id, name, tags, image) => ({ id, name, image, subtitle: tags.map((tag) => `#${tag}`).join(" ") });

const defaultItems = [
  make(1, "استایل فرمال و تاکسیدو کلاسیک مردانه", ["بهارفصل", "رسمی", "کاری"], trend1),
  make(2, "استایل مینیمال لتین و ساحلی زنانه", ["تابستان", "بهار", "روزمره"], trend2),
  make(3, "استایل استریت‌ور / خیابانی مردانه", ["پاییز", "دانشگاه", "جدید", "روزمره"], trend3),
  make(4, "استایل الگانت پاییزه با ترنچ‌کت زنانه", ["قرار", "کاری", "پاییز"], trend4),
  make(5, "استایل اسمارت کژوال مردانه", ["بهار", "پاییز", "روزمره", "کاری"], trend5),
];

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

// Reusable: <Trend title="..." items={[...]} moreTo="/trends" /> for every slider on the home page.
export function Trend({ title = "ست های ترند روز", items = defaultItems, moreTo = "/trends" }) {
  const [active, setActive] = useState(0);
  const [liked, setLiked] = useState([]);
  const sliderRef = useRef(null);

  useEffect(() => {
    const slider = sliderRef.current;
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
  }, [items]);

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

        <div
          ref={sliderRef}
          className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4 [scrollbar-width:none] md:grid md:grid-cols-5 md:gap-3 md:overflow-visible md:pb-0"
        >
          {items.map((item, i) => (
            // this wrapper sets the card width in the mobile slider; on desktop the grid decides
            <div key={item.id} data-index={i} className="w-44 shrink-0 snap-start md:w-auto">
              <ProductCard
                product={item}
                favorite={liked.includes(item.id)}
                onToggleFavorite={toggleLike}
                href="/outfit"
              />
            </div>
          ))}
        </div>

        <div className="mt-3 flex justify-center gap-3 md:hidden">
          {items.map((item, i) => (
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
      </div>
    </section>
  );
}
