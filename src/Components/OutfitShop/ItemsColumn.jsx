import "./OutfitShop.css";

export function ItemsColumn({ items }) {
    return (
        <div className="items-card">
            <div className="shop-head">
                <h2 className="shop-head-title-plain">اجزای استایل</h2>
            </div>

            <div className="px-3">
                {items.map((item) => (
                    <div key={item.id} className="shop-slot">
                        <div className="item-row">
                            <span>{item.name}</span>
                            <div className="item-thumb">
                                <img src={item.image} alt="" className="h-full w-full object-contain" />
                            </div>
                        </div>
                    </div>
                ))}
                {items.length === 0 && <p className="py-8 text-center text-sm text-ashen">برای این استایل قلمی ثبت نشده است.</p>}
            </div>
        </div>
    );
}
