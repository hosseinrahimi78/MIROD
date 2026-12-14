import emptyIllustration from "../../assets/images/emptyFav.png";

export function EmptyFavorites() {
    return (
        <section className="flex flex-col items-center gap-3 px-4 py-12 text-center md:py-24">
            <img src={emptyIllustration} alt="" className="h-36 w-36 md:h-60 md:w-60" />
            <h2 className="font-titr text-base text-dark-brown md:text-4xl">لیست علاقمندی شما خالی است</h2>
            <p className="font-inter text-xs text-ashen md:text-xl">
                هنوز هیچ موردی را به علاقه مندی های خود اضافه نکرده اید.
            </p>
        </section>
    );
}
