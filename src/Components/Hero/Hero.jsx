import "../../General.css";
import "./Hero.css";
import desktopImg from "../../assets/images/hero/HeroDesktop.png";
import mobileImg from "../../assets/images/hero/HeroMobile.png";
import nextArrow from '../../assets/icons/arrows/next-white.png';
import nextBlack from '../../assets/icons/arrows/next-black.png';

export function Hero() {
    return (
        <section className="relative h-65 overflow-hidden md:h-137.5 rounded-2xl mb-8 lg:h-210">
            <img
                src={desktopImg}
                alt="Our latest collection"
                className="absolute top-0 inset-0 hidden h-full w-full object-top md:block"
            />
            <img
                src={mobileImg}
                alt="Our latest collection"
                className="absolute inset-0 h-full w-full object-cover md:hidden"
            />
            <div className="relative md:ml-48 z-10 flex h-full flex-col items-start justify-center px-6 text-center md:px-12">
                <div className="flex flex-col justify-center items-center">
                    <h1 className="text-3xl text-brown md:text-5xl font-felix">
                        MIROD
                    </h1>
                    <p className="mt-4 font-bold text-black font-nazanin text-md max-w-48 md:max-w-none md:text-2xl">
                        با قدرت هوش مصنوعی, استایل رویایی خود را بسازید
                    </p>
                    <p className="hidden text-black font-nazanin text-xs mt-2 md:block"> !ست های ترند,پبشنهاد های هوشمند و تجربه خرید آسان همه در یک جا</p>
                    <button
                        type="button"
                        onClick={() => document.getElementById("quick-access")?.scrollIntoView({ behavior: "smooth" })}
                        className="mt-6 bg-brown px-6 py-3 text-white flex w-fit items-center justify-between gap-2 rounded-4xl transition-opacity hover:opacity-80"
                    >
                        <p className="text-sm md:text-xl font-nazanin">شروع کنید</p>
                        <img src={nextArrow} alt="" className="group-hover:hidden md:w-8 md:h-8 w-5 h-5" />
                        <img src={nextBlack} alt="" className="hidden group-hover:block md:w-8 md:h-8 w-5 h-5" />
                    </button>
                </div>

            </div>
        </section>
    );
}
