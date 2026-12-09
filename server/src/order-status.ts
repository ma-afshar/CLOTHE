// Order lifecycle rules, kept free of database code so they can be tested on their own.

export type OrderStatusName = "PENDING" | "CONFIRMED" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED" | "REFUNDED";
export type PaymentStatusName = "PENDING" | "PAID" | "FAILED" | "PARTIALLY_REFUNDED" | "REFUNDED";

// Which statuses an order may move to from each status.
const TRANSITIONS: Record<OrderStatusName, OrderStatusName[]> = {
  PENDING: ["CONFIRMED", "PROCESSING", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "SHIPPED", "CANCELLED"],
  PROCESSING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED", "CANCELLED"],
  DELIVERED: ["REFUNDED"],
  CANCELLED: [],
  REFUNDED: [],
};

export const allowedNextStatuses = (from: OrderStatusName): OrderStatusName[] => TRANSITIONS[from] ?? [];
export const canTransition = (from: OrderStatusName, to: OrderStatusName) => from === to || allowedNextStatuses(from).includes(to);

// Statuses after which the goods are back in stock (cancelled or refunded orders).
const RETURNS_STOCK = new Set<OrderStatusName>(["CANCELLED", "REFUNDED"]);

export type StatusEffects = { restoreStock: boolean; paymentStatus: PaymentStatusName | null };

// What else must change when an order moves from one status to another.
export function statusEffects(from: OrderStatusName, to: OrderStatusName, paymentStatus: PaymentStatusName): StatusEffects {
  if (from === to) return { restoreStock: false, paymentStatus: null };
  const restoreStock = RETURNS_STOCK.has(to) && !RETURNS_STOCK.has(from);
  let nextPayment: PaymentStatusName | null = null;
  if (to === "REFUNDED") nextPayment = "REFUNDED";
  else if (to === "CANCELLED") nextPayment = paymentStatus === "PAID" ? "REFUNDED" : paymentStatus === "PENDING" ? "FAILED" : null;
  return { restoreStock, paymentStatus: nextPayment && nextPayment !== paymentStatus ? nextPayment : null };
}
