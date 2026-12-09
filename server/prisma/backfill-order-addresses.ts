/**
 * Gives every existing order a realistic Iranian delivery address (English fields + a Persian copy under `fa`).
 * Only the `shippingAddress` column is written; items, payments, stock and statuses are not touched.
 * Safe to re-run: the same order always gets the same address.
 *
 * Run:  bun run prisma/backfill-order-addresses.ts
 */
import { prisma } from "../src/db/prisma";
import { buildShippingAddress } from "../src/iran-addresses";

const customers = await prisma.user.findMany({ where: { role: "CUSTOMER" }, orderBy: { email: "asc" }, select: { id: true, email: true, firstName: true, lastName: true, firstNameFa: true, lastNameFa: true } });
const slotOf = new Map(customers.map((customer, index) => [customer.id, index]));
const orders = await prisma.order.findMany({ orderBy: [{ placedAt: "asc" }, { number: "asc" }], select: { id: true, userId: true } });

const perCustomer = new Map<string, number>();
let updated = 0;
for (const order of orders) {
  const customer = customers.find((entry) => entry.id === order.userId);
  if (!customer) continue;
  const orderIndex = perCustomer.get(customer.id) ?? 0;
  perCustomer.set(customer.id, orderIndex + 1);
  await prisma.order.update({ where: { id: order.id }, data: { shippingAddress: buildShippingAddress(customer, slotOf.get(customer.id) ?? 0, orderIndex) } });
  updated += 1;
}
console.log(`Updated the delivery address of ${updated} of ${orders.length} orders.`);
await prisma.$disconnect();
