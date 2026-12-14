import { Fragment } from "react";
import starIcon from "../../assets/icons/home/star.png"
import controlPanelIcon from "../../assets/icons/home/control-panel.png"
import seeIcon from "../../assets/icons/home/see.png"
import shoppingBegicon from "../../assets/icons/shop/shopping-bag.png"
import chevronicon from "../../assets/icons/arrows/chevron.png"
import "../../General.css";
const steps = [
  {
    id: 1,
    title: "انتخاب روش شروع",
    desc: "از ست های آماده یا آپلود عکس شروع کنید",
    Icon: starIcon,
  },
  {
    id: 2,
    title: "شخصی‌سازی استایل",
    desc: "مناسبت، فصل، سلیقه و اطلاعات شخصی خود را مشخص کنید",
    Icon: controlPanelIcon,
  },
  {
    id: 3,
    title: "مشاهده نتیجه",
    desc: "ست های پیشنهادی رو ببینید و از انتخابتان مطمئن شوید",
    Icon: seeIcon,
  },
  {
    id: 4,
    title: "خرید",
    desc: "پس از اطمینان از ست مدنظرتان آن را از سایت های مورد تایید ما خریداری کنید",
    Icon: shoppingBegicon,
  },
];

export function HowItWorks() {
  return (
    <section dir="rtl" className="px-4 py-6 md:px-12 md:w-[95%] m-auto">
      <div className="rounded-2xl bg-cream px-4 py-5 md:px-10 md:py-8">
        <h2 className="font-titr text-lg md:text-center md:text-2xl">
          چطور کار میکنه؟
        </h2>
        <p className="mt-1 font-inter text-xs text-ashen md:text-center md:text-[10px]">
          در چند قدم استایل دلخواهت و بساز.
        </p>
        <div dir="ltr" className="mt-6 flex items-start justify-between md:mt-8">
          {steps.map(({ id, title, desc, Icon }, i) => (
            <Fragment key={id}>
              <div
                dir="rtl"
                className="flex min-w-0 flex-1 flex-col items-center gap-2 text-center md:gap-3"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-cream-light text-brown md:h-16 md:w-16">
                  <img src={Icon} alt="" className="h-6 w-6 object-contain" />
                </div>
                <span className="hidden font-bold h-8 w-8 items-center justify-center rounded-full bg-brown/15 font-inter text-base text-brown md:flex">
                  {id}
                </span>
                <h3 className="font-inter text-[10px] font-bold md:text-base">
                  {title}
                </h3>
                <p className="hidden max-w-56 font-inter text-[10px] leading-4 text-ashen md:block">
                  {desc}
                </p>
              </div>
              {i < steps.length - 1 && <img
                src={chevronicon}
                alt=""
                className=""
              />}
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}
