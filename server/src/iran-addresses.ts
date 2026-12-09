// Realistic Iranian delivery addresses for demo orders, in Persian and English.
// A "place" is just the location; the recipient is always the customer who placed the order.

type Place = {
  state: string; city: string; postalCode: string; line1: string; line2?: string;
  fa: { state: string; city: string; line1: string; line2?: string };
};

export const DEMO_PLACES: Place[] = [
  { state: "Tehran", city: "Tehran", postalCode: "1968653815", line1: "No. 14, Valiasr Street, near Tajrish Square", line2: "Unit 5, 3rd floor",
    fa: { state: "تهران", city: "تهران", line1: "خیابان ولیعصر، نزدیک میدان تجریش، پلاک ۱۴", line2: "طبقه سوم، واحد ۵" } },
  { state: "Razavi Khorasan", city: "Mashhad", postalCode: "9187613455", line1: "No. 32, Ahmadabad Boulevard, Hashemiyeh 12", line2: "Unit 2",
    fa: { state: "خراسان رضوی", city: "مشهد", line1: "بلوار احمدآباد، هاشمیه ۱۲، پلاک ۳۲", line2: "واحد ۲" } },
  { state: "Isfahan", city: "Isfahan", postalCode: "8174673618", line1: "No. 8, Chahar Bagh Abbasi Street, near Si-o-se-pol", line2: "Unit 1",
    fa: { state: "اصفهان", city: "اصفهان", line1: "خیابان چهارباغ عباسی، نزدیک سی‌وسه‌پل، پلاک ۸", line2: "واحد ۱" } },
  { state: "Fars", city: "Shiraz", postalCode: "7134853912", line1: "No. 21, Zand Street, near Karim Khan Citadel", line2: "Unit 4, 2nd floor",
    fa: { state: "فارس", city: "شیراز", line1: "خیابان زند، نزدیک ارگ کریم‌خان، پلاک ۲۱", line2: "طبقه دوم، واحد ۴" } },
  { state: "East Azerbaijan", city: "Tabriz", postalCode: "5157683921", line1: "No. 5, Valiasr Street, Elgoli Boulevard", line2: "Unit 3",
    fa: { state: "آذربایجان شرقی", city: "تبریز", line1: "بلوار ایل‌گلی، خیابان ولیعصر، پلاک ۵", line2: "واحد ۳" } },
  { state: "Mazandaran", city: "Sari", postalCode: "4816613572", line1: "No. 17, Farah Abad Boulevard, Golestan Alley",
    fa: { state: "مازندران", city: "ساری", line1: "بلوار فرح‌آباد، کوچه گلستان، پلاک ۱۷" } },
  { state: "Khuzestan", city: "Ahvaz", postalCode: "6135713924", line1: "No. 9, Kianpars, 4th Street", line2: "Unit 6",
    fa: { state: "خوزستان", city: "اهواز", line1: "کیانپارس، خیابان چهارم، پلاک ۹", line2: "واحد ۶" } },
  { state: "Kermanshah", city: "Kermanshah", postalCode: "6718773541", line1: "No. 40, Modarres Boulevard, near Taq-e Bostan",
    fa: { state: "کرمانشاه", city: "کرمانشاه", line1: "بلوار مدرس، نزدیک طاق‌بستان، پلاک ۴۰" } },
];

type Customer = { email: string; firstName: string; lastName: string; firstNameFa?: string | null; lastNameFa?: string | null };

// A customer mostly orders to one home address and sometimes to others (work, family).
const placeIndex = (customerSlot: number, orderIndex: number) => {
  const roll = (orderIndex * 7 + customerSlot * 3) % 10;
  const home = customerSlot % DEMO_PLACES.length;
  if (roll < 6) return home;
  return (home + 1 + (roll % 3)) % DEMO_PLACES.length;
};

const phoneFor = (customerSlot: number) => `09${[12, 15, 13, 17, 14, 11][customerSlot % 6]}${String(1234567 + customerSlot * 1111).slice(0, 7)}`;

/** The shipping address stored on an order: English fields plus a Persian copy under `fa`. */
export function buildShippingAddress(customer: Customer, customerSlot: number, orderIndex: number) {
  const place = DEMO_PLACES[placeIndex(customerSlot, orderIndex)];
  return {
    firstName: customer.firstName, lastName: customer.lastName, phone: phoneFor(customerSlot),
    country: "Iran", state: place.state, city: place.city, postalCode: place.postalCode, line1: place.line1, ...(place.line2 ? { line2: place.line2 } : {}),
    fa: { firstName: customer.firstNameFa || customer.firstName, lastName: customer.lastNameFa || customer.lastName, country: "ایران", state: place.fa.state, city: place.fa.city, line1: place.fa.line1, ...(place.fa.line2 ? { line2: place.fa.line2 } : {}) },
  };
}
