import hero from "../assets/images/trends/trend5.png";
import coat from "../assets/images/items/coat.png";
import shirt from "../assets/images/items/shirt.png";
import belt from "../assets/images/items/belt.png";
import pants from "../assets/images/items/pants.png";
import shoe from "../assets/images/items/shoe.png";
import watch from "../assets/images/items/watch.png";

// Each item has two buying options: economic and luxury.
// option = { store (domain), name (product name at that store), price (number, in toman) }
export const outfit = {
    name: "اسمارت کژوال مردانه",
    subtitle: "انتخاب خرید متناسب با سلیقه و بودجه شما",
    includes: "کت تک مردانه + پیراهن سفید + کمربند + شلوار کتان + کفش لوفر + ساعت مچی",
    image: hero,
    items: [
        {
            id: 1,
            name: "کت تک",
            mobileName: "کت تک مردانه",
            image: coat,
            economic: { store: "armandress.ir", name: "کت تک مردانه", price: 4900000 },
            luxury: { store: "branellocucinelli.com", name: "کت تک مردانه", price: 28500000 },
        },
        {
            id: 2,
            name: "پیراهن",
            image: shirt,
            economic: { store: "mango.com", name: "پیراهن رسمی مردانه", price: 1990000 },
            luxury: { store: "zegna.com", name: "پیراهن سفید مردانه", price: 8900000 },
        },
        {
            id: 3,
            name: "کمربند",
            image: belt,
            economic: { store: "Next.com", name: "کمربند چرمی", price: 990000 },
            luxury: { store: "salvator.com", name: "کمربند چرمی", price: 4800000 },
        },
        {
            id: 4,
            name: "شلوار کتان",
            image: pants,
            economic: { store: "Uniqlo.com", name: "شلوار کتان", price: 2900000 },
            luxury: { store: "incotex.com", name: "شلوار کتان", price: 10500000 },
        },
        {
            id: 5,
            name: "کفش لوفر",
            image: shoe,
            economic: { store: "Clarks.com", name: "کفش چرمی", price: 3400000 },
            luxury: { store: "charchs.com", name: "کفش چرمی", price: 13900000 },
        },
        {
            id: 6,
            name: "ساعت مچی",
            image: watch,
            economic: { store: "zamaniran.com", name: "ساعت مچی", price: 4690000 },
            luxury: { store: "timebondwatches.ir", name: "ساعت مچی", price: 6900000 },
        },
    ],
};
