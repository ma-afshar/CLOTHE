// Order status rules shared by the orders screen. They mirror server/src/order-status.ts.

export type OrderStatusName = "PENDING" | "CONFIRMED" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED" | "REFUNDED";

export const ORDER_STATUSES: OrderStatusName[] = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];

const NEXT: Record<OrderStatusName, OrderStatusName[]> = {
  PENDING: ["CONFIRMED", "PROCESSING", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "SHIPPED", "CANCELLED"],
  PROCESSING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED", "CANCELLED"],
  DELIVERED: ["REFUNDED"],
  CANCELLED: [],
  REFUNDED: [],
};

export const nextStatuses = (status: string): OrderStatusName[] => NEXT[status as OrderStatusName] ?? [];
export const returnsStock = (status: string) => status === "CANCELLED" || status === "REFUNDED";

const LABELS: Record<OrderStatusName, [string, string]> = {
  PENDING: ["در انتظار", "Pending"],
  CONFIRMED: ["تأییدشده", "Confirmed"],
  PROCESSING: ["در حال پردازش", "Processing"],
  SHIPPED: ["ارسال‌شده", "Shipped"],
  DELIVERED: ["تحویل‌شده", "Delivered"],
  CANCELLED: ["لغوشده", "Cancelled"],
  REFUNDED: ["بازپرداخت‌شده", "Refunded"],
};

export const orderStatusLabel = (status: string, language: "fa" | "en") => {
  const entry = LABELS[status as OrderStatusName];
  return entry ? entry[language === "fa" ? 0 : 1] : status;
};

const PAYMENT: Record<string, [string, string]> = {
  PENDING: ["در انتظار پرداخت", "Pending"],
  PAID: ["پرداخت‌شده", "Paid"],
  FAILED: ["ناموفق", "Failed"],
  PARTIALLY_REFUNDED: ["بازپرداخت جزئی", "Partly refunded"],
  REFUNDED: ["بازپرداخت‌شده", "Refunded"],
};
export const paymentStatusLabel = (status: string | undefined, language: "fa" | "en") => {
  const entry = PAYMENT[status ?? ""];
  return entry ? entry[language === "fa" ? 0 : 1] : status ?? "";
};

const SHIPMENT: Record<string, [string, string]> = {
  PENDING: ["در انتظار", "Pending"],
  READY: ["آماده ارسال", "Ready"],
  SHIPPED: ["ارسال‌شده", "Shipped"],
  IN_TRANSIT: ["در مسیر", "In transit"],
  DELIVERED: ["تحویل‌شده", "Delivered"],
  RETURNED: ["مرجوع‌شده", "Returned"],
};
export const SHIPMENT_STATUSES = Object.keys(SHIPMENT);
export const shipmentStatusLabel = (status: string | undefined, language: "fa" | "en") => {
  const entry = SHIPMENT[status ?? ""];
  return entry ? entry[language === "fa" ? 0 : 1] : status ?? "";
};

// Money as the table shows it: dollars in English, tomans in Persian (1 USD = 100,000 IRT everywhere in this app).
export const formatOrderMoney = (value: string | number | undefined, currency: string, language: "fa" | "en") => {
  const amount = Number(value ?? 0);
  if (language === "fa") return `${Math.round(amount * (currency === "IRT" ? 1 : 100000)).toLocaleString("fa-IR")} تومان`;
  return `$${(currency === "IRT" ? amount / 100000 : amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

// Server error text -> Persian, for the messages the orders screen can receive.
const ERRORS_FA: Record<string, string> = {
  "Order not found.": "این سفارش پیدا نشد.",
  "This order status change is not allowed.": "این تغییر وضعیت برای سفارش مجاز نیست.",
  "The order was changed by someone else. Reload and try again.": "وضعیت سفارش توسط شخص دیگری تغییر کرده است. صفحه را به‌روز کنید و دوباره تلاش کنید.",
  "The tracking link must start with http:// or https://.": "لینک رهگیری باید با http:// یا https:// شروع شود.",
  "This tracking number is already used by another order.": "این کد رهگیری برای سفارش دیگری ثبت شده است.",
  "Authentication required.": "ابتدا وارد حساب شوید.",
  "Administrator access required.": "دسترسی مدیر لازم است.",
  "Request failed.": "درخواست ناموفق بود.",
  "Action failed.": "عملیات ناموفق بود.",
};
export const orderErrorText = (message: string, language: "fa" | "en") => language === "fa" ? (ERRORS_FA[message] ?? "عملیات انجام نشد. دوباره تلاش کنید.") : message;
