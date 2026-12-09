import { prisma } from "../src/db/prisma";
import { InventoryMovementType, OrderStatus, PaymentStatus } from "../src/generated/prisma/enums";
import { buildShippingAddress } from "../src/iran-addresses";

/**
 * Rebuilds ALL demo orders so the admin dashboard / analytics charts have realistic, internally consistent data:
 *  - ~90 days of orders ending today (so the 7 / 30 / 90 day ranges are all populated),
 *  - revenue on the charts = sum of PAID orders, and DailyMetric is regenerated from exactly those orders,
 *  - stock is recomputed from the sold quantities (cancelled / failed / refunded orders return their stock).
 * Deterministic (seeded RNG), so re-running gives the same shape of data relative to today.
 *
 * Run alone:  bun run prisma/seed-orders.ts
 */

const DAYS = 90;
const MIN_REMAINING_STOCK = 2;

const mulberry32 = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

type BaseStock = Map<string, number>;

export async function seedOrders(baseStockByVariant?: BaseStock) {
  const rand = mulberry32(20260907);
  const pick = <T,>(items: T[]) => items[Math.floor(rand() * items.length)];
  const ordersPerCustomer = new Map<string, number>();

  const customers = await prisma.user.findMany({ where: { role: "CUSTOMER", isActive: true }, orderBy: { email: "asc" } });
  if (!customers.length) throw new Error("No active customers found – run the main seed first.");
  const variants = await prisma.productVariant.findMany({
    where: { isActive: true, product: { status: "ACTIVE" } },
    include: { product: { select: { id: true, name: true, featured: true } } },
    orderBy: { sku: "asc" },
  });
  if (!variants.length) throw new Error("No active products found – run the main seed first.");

  // Stock before any demo sales: given by the caller (full seed) or reconstructed from the old demo movements.
  const oldSales = await prisma.inventoryMovement.groupBy({ by: ["variantId"], where: { type: InventoryMovementType.SALE, reference: { startsWith: "DEMO-" } }, _sum: { quantity: true } });
  const oldSold = new Map(oldSales.map((row) => [row.variantId, Math.abs(row._sum.quantity ?? 0)]));
  const baseStock = new Map<string, number>(variants.map((variant) => [variant.id, baseStockByVariant?.get(variant.id) ?? variant.stock + (oldSold.get(variant.id) ?? 0)]));
  const remaining = new Map(baseStock);

  // Popular products get picked more often so "Best sellers" has a believable ranking.
  const weighted = variants.flatMap((variant) => Array.from({ length: variant.product.featured ? 4 : 1 }, () => variant));

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const now = new Date();
  const orders: Array<Parameters<typeof prisma.order.create>[0]["data"]> = [];
  const metrics = new Map<number, { revenue: number; orders: number; customers: Set<string> }>();
  const usedNumbers = new Set<string>();
  const sold = new Map<string, number>();

  for (let daysAgo = DAYS - 1; daysAgo >= 0; daysAgo -= 1) {
    const day = new Date(today); day.setDate(today.getDate() - daysAgo);
    const trend = 1 + 1.4 * (1 - daysAgo / (DAYS - 1)); // sales grow towards today
    const weekend = [4, 5].includes(day.getDay()) ? 0.8 : 0;
    let count = Math.floor(0.6 + (trend + weekend) * rand() * 2.1);
    if (daysAgo < 7) count = Math.max(1, count); // the 7-day chart never has an empty day
    for (let index = 0; index < count; index += 1) {
      const placedAt = new Date(day);
      const hour = 9 + Math.floor(rand() * 13);
      placedAt.setHours(hour, Math.floor(rand() * 60), Math.floor(rand() * 60), 0);
      if (placedAt > now) placedAt.setTime(now.getTime() - Math.floor(rand() * 3_600_000) - 60_000);

      // Order status depends on how old the order is.
      const roll = rand();
      let status: OrderStatus; let paymentStatus: PaymentStatus;
      if (daysAgo > 14) {
        if (roll < 0.9) { status = OrderStatus.DELIVERED; paymentStatus = PaymentStatus.PAID; }
        else if (roll < 0.95) { status = OrderStatus.CANCELLED; paymentStatus = PaymentStatus.FAILED; }
        else { status = OrderStatus.REFUNDED; paymentStatus = PaymentStatus.REFUNDED; }
      } else if (daysAgo > 3) {
        if (roll < 0.62) { status = OrderStatus.DELIVERED; paymentStatus = PaymentStatus.PAID; }
        else if (roll < 0.9) { status = OrderStatus.SHIPPED; paymentStatus = PaymentStatus.PAID; }
        else if (roll < 0.96) { status = OrderStatus.CANCELLED; paymentStatus = PaymentStatus.FAILED; }
        else { status = OrderStatus.REFUNDED; paymentStatus = PaymentStatus.REFUNDED; }
      } else {
        if (roll < 0.3) { status = OrderStatus.SHIPPED; paymentStatus = PaymentStatus.PAID; }
        else if (roll < 0.6) { status = OrderStatus.PROCESSING; paymentStatus = PaymentStatus.PAID; }
        else if (roll < 0.85) { status = OrderStatus.CONFIRMED; paymentStatus = PaymentStatus.PAID; }
        else { status = OrderStatus.PENDING; paymentStatus = PaymentStatus.PENDING; }
      }
      const countsAsSale = status !== OrderStatus.CANCELLED && status !== OrderStatus.REFUNDED;

      const lineCount = 1 + Math.floor(rand() * 3);
      const lines: Array<{ variant: (typeof variants)[number]; quantity: number }> = [];
      for (let attempt = 0; attempt < 12 && lines.length < lineCount; attempt += 1) {
        const variant = pick(weighted);
        if (lines.some((line) => line.variant.id === variant.id)) continue;
        let quantity = 1 + (rand() < 0.28 ? 1 : 0) + (Number(variant.price) < 60 && rand() < 0.3 ? 1 : 0);
        if (countsAsSale) {
          const available = (remaining.get(variant.id) ?? 0) - MIN_REMAINING_STOCK;
          if (available < 1) continue;
          quantity = Math.min(quantity, available);
        }
        lines.push({ variant, quantity });
      }
      if (!lines.length) continue;
      if (countsAsSale) for (const line of lines) {
        remaining.set(line.variant.id, (remaining.get(line.variant.id) ?? 0) - line.quantity);
        sold.set(line.variant.id, (sold.get(line.variant.id) ?? 0) + line.quantity);
      }

      const total = Math.round(lines.reduce((sum, line) => sum + Number(line.variant.price) * line.quantity, 0) * 100) / 100;
      const customer = pick(customers);
      const customerOrderIndex = ordersPerCustomer.get(customer.id) ?? 0;
      ordersPerCustomer.set(customer.id, customerOrderIndex + 1);
      let number = "";
      do { number = `MS-${placedAt.getTime().toString(36).toUpperCase()}-${Math.floor(rand() * 65536).toString(16).toUpperCase().padStart(4, "0")}`; } while (usedNumbers.has(number));
      usedNumbers.add(number);

      orders.push({
        number, userId: customer.id, email: customer.email, status, paymentStatus, currency: "USD",
        subtotal: total, grandTotal: total, placedAt,
        shippingAddress: buildShippingAddress(customer, customers.indexOf(customer), customerOrderIndex),
        items: { create: lines.map((line) => ({ productId: line.variant.product.id, variantId: line.variant.id, productName: line.variant.product.name, variantName: line.variant.title, sku: line.variant.sku, quantity: line.quantity, unitPrice: line.variant.price, total: Math.round(Number(line.variant.price) * line.quantity * 100) / 100 })) },
        payments: { create: { provider: "demo", providerRef: `PAY-${number}`, status: paymentStatus, amount: total, paidAt: paymentStatus === PaymentStatus.PAID || paymentStatus === PaymentStatus.REFUNDED ? placedAt : null } },
      });

      const entry = metrics.get(daysAgo) ?? { revenue: 0, orders: 0, customers: new Set<string>() };
      entry.orders += 1; entry.customers.add(customer.id);
      if (paymentStatus === PaymentStatus.PAID) entry.revenue += total;
      metrics.set(daysAgo, entry);
    }
  }

  // --- write everything ---------------------------------------------------------------------------------
  await prisma.order.deleteMany(); // items / payments / shipments cascade
  await prisma.inventoryMovement.deleteMany({ where: { reference: { startsWith: "DEMO-" } } });
  for (const order of orders) await prisma.order.create({ data: order });

  const stamp = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  for (const variant of variants) {
    const final = remaining.get(variant.id) ?? variant.stock;
    await prisma.productVariant.update({ where: { id: variant.id }, data: { stock: final } });
    const quantity = sold.get(variant.id) ?? 0;
    if (quantity > 0) await prisma.inventoryMovement.create({ data: { variantId: variant.id, type: InventoryMovementType.SALE, quantity: -quantity, balance: final, reference: `DEMO-ORDERS-${stamp}`, note: "Stock used by the generated demo orders." } });
  }

  await prisma.dailyMetric.deleteMany();
  for (let daysAgo = DAYS - 1; daysAgo >= 0; daysAgo -= 1) {
    const date = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate() - daysAgo));
    const entry = metrics.get(daysAgo) ?? { revenue: 0, orders: 0, customers: new Set<string>() };
    const netRevenue = Math.round(entry.revenue * 100) / 100;
    await prisma.dailyMetric.create({ data: { date, netRevenue, grossRevenue: Math.round((netRevenue / 0.92) * 100) / 100, orderCount: entry.orders, customerCount: entry.customers.size, visitorCount: Math.max(entry.orders * 29, 40), conversionRate: 3.28 } });
  }

  const paid = orders.filter((order) => order.paymentStatus === PaymentStatus.PAID);
  console.log(`Orders: ${orders.length} (paid ${paid.length}), revenue $${paid.reduce((sum, order) => sum + Number(order.grandTotal), 0).toLocaleString()}, products sold ${[...sold.values()].reduce((a, b) => a + b, 0)} units.`);
}

if (import.meta.main) {
  seedOrders().then(() => prisma.$disconnect()).catch(async (error) => { console.error(error); await prisma.$disconnect(); process.exit(1); });
}
