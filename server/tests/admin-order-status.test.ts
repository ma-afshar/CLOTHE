import { beforeEach, expect, mock, test } from "bun:test";

// Isolated route tests: an in-memory fake replaces the database.
type Order = { id: string; number: string; status: string; paymentStatus: string; items: Array<{ variantId: string | null; quantity: number }> };
let order: Order | null;
const stock = new Map<string, number>();
const movements: Array<Record<string, unknown>> = [];
const paymentUpdates: Array<Record<string, unknown>> = [];

const tx = {
  order: {
    updateMany: mock(async ({ where, data }: { where: { id: string; status: string }; data: { status: string; paymentStatus?: string } }) => {
      if (!order || order.id !== where.id || order.status !== where.status) return { count: 0 };
      order = { ...order, ...data }; return { count: 1 };
    }),
    findUnique: mock(async () => order),
  },
  payment: { updateMany: mock(async (args: Record<string, unknown>) => { paymentUpdates.push(args); return { count: 1 }; }) },
  productVariant: { update: mock(async ({ where, data }: { where: { id: string }; data: { stock: { increment: number } } }) => { const next = (stock.get(where.id) ?? 0) + data.stock.increment; stock.set(where.id, next); return { stock: next }; }) },
  inventoryMovement: { create: mock(async ({ data }: { data: Record<string, unknown> }) => { movements.push(data); return data; }) },
};
mock.module("../src/db/prisma", () => ({ prisma: { order: { findUnique: mock(async () => order) }, $transaction: async (fn: (t: typeof tx) => unknown) => fn(tx) } }));
mock.module("../src/auth", () => ({
  authenticatedUser: async (authorization?: string) => { const role = authorization?.replace("Bearer ", ""); return role ? { id: "u", role, isActive: true } : null; },
  isAdmin: (role: string) => role === "ADMIN" || role === "STAFF",
}));
const { adminRoutes } = await import("../src/routes/admin");
const change = (status: string, role = "ADMIN") => adminRoutes.handle(new Request("http://localhost/api/admin/orders/o1/status", {
  method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${role}` }, body: JSON.stringify({ status }),
}));

beforeEach(() => {
  order = { id: "o1", number: "MS-TEST", status: "PROCESSING", paymentStatus: "PAID", items: [{ variantId: "v1", quantity: 2 }, { variantId: "v2", quantity: 1 }, { variantId: null, quantity: 5 }] };
  stock.clear(); stock.set("v1", 10); stock.set("v2", 4); movements.length = 0; paymentUpdates.length = 0;
});

test("customers cannot change an order status", async () => {
  expect((await change("SHIPPED", "CUSTOMER")).status).toBe(403);
});

test("cancelling a paid order returns the stock, logs it and refunds the payment", async () => {
  const response = await change("CANCELLED");
  expect(response.status).toBe(200);
  expect(stock.get("v1")).toBe(12);
  expect(stock.get("v2")).toBe(5);
  expect(movements).toHaveLength(2);
  expect(movements[0]).toMatchObject({ variantId: "v1", type: "RETURN", quantity: 2, balance: 12, reference: "MS-TEST" });
  expect(order).toMatchObject({ status: "CANCELLED", paymentStatus: "REFUNDED" });
  expect(paymentUpdates).toHaveLength(1);
});

test("a normal forward change does not touch stock or payment", async () => {
  const response = await change("SHIPPED");
  expect(response.status).toBe(200);
  expect(stock.get("v1")).toBe(10);
  expect(movements).toHaveLength(0);
  expect(paymentUpdates).toHaveLength(0);
  expect(order).toMatchObject({ status: "SHIPPED", paymentStatus: "PAID" });
});

test("an impossible change is refused and changes nothing", async () => {
  order!.status = "DELIVERED";
  const response = await change("PENDING");
  expect(response.status).toBe(409);
  expect(await response.json()).toMatchObject({ error: "This order status change is not allowed." });
  expect(order!.status).toBe("DELIVERED");
  expect(movements).toHaveLength(0);
});

test("a cancelled order cannot be cancelled again, so stock is never returned twice", async () => {
  expect((await change("CANCELLED")).status).toBe(200);
  const again = await change("CANCELLED");
  expect(again.status).toBe(200);
  expect(stock.get("v1")).toBe(12);
  expect(movements).toHaveLength(2);
});

test("missing orders return 404", async () => {
  order = null;
  expect((await change("SHIPPED")).status).toBe(404);
});
