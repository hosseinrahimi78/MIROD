import { Link } from "react-router";
import "../../General.css";
import kidsIcon from "../../assets/icons/home/quick-kids.png";
import trendIcon from "../../assets/icons/home/quick-trend.png";
import buildIcon from "../../assets/icons/home/quick-build.png";
import smartIcon from "../../assets/icons/home/quick-smart.png";

const cards = [
    { to: `/trends?age=${encodeURIComponent("کودک,نوجوان")}`, icon: kidsIcon, title: "استایل بچگانه", text: "ترند لباس های کودک و نوجوان" },
    { to: "/trends", icon: trendIcon, title: "استایل ترند", text: "از استایل های آماده ما ایده بگیرید" },
    { to: "/build", icon: buildIcon, title: "ساخت استایل", text: "ترکیب لباس ها به دلخواه" },
    { to: "/smart", icon: smartIcon, title: "پیشنهاد هوشمند", text: "بر اساس عکس یا سلیقه شما" },
];

export function QuickAccess() {
    return (
        <section id="quick-access" dir="rtl" className="scroll-mt-4 px-4 py-6 md:px-12">
            <nav aria-label="دسترسی سریع" className="flex flex-col-reverse gap-3 md:grid md:grid-cols-4 md:gap-6">
                {cards.map((card) => (
                    <Link
                        key={card.to}
                        to={card.to}
                        className="flex items-center gap-4 rounded-3xl border border-brown bg-linear-to-b from-cream-light to-cream px-5 py-5 text-right transition-shadow hover:shadow-md md:flex-col md:gap-2 md:px-3 md:py-8 md:text-center"
                    >
                        <img src={card.icon} alt="" className="h-12 w-12 shrink-0" />
                        <div className="min-w-0">
                            <h2 className="font-inter text-base font-bold text-dark-brown md:text-lg">{card.title}</h2>
                            <p className="mt-1 font-inter text-xs text-ashen md:text-sm">{card.text}</p>
                        </div>
                    </Link>
                ))}
            </nav>
        </section>
    );
}
