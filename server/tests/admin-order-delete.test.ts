import { beforeEach, expect, mock, test } from "bun:test";

// Isolated route tests: no connection to the store database or real orders.
const deleteMany = mock(async (_query: { where: { id: string } }) => ({ count: 1 }));
mock.module("../src/db/prisma", () => ({ prisma: { order: { deleteMany } } }));
mock.module("../src/auth", () => ({
  authenticatedUser: async (authorization?: string) => {
    const role = authorization?.replace("Bearer ", "");
    return role ? { id: "test-user", role, isActive: true } : null;
  },
  isAdmin: (role: string) => role === "ADMIN" || role === "STAFF",
}));
const { adminRoutes } = await import("../src/routes/admin");
const remove = (role?: string) => adminRoutes.handle(new Request("http://localhost/api/admin/orders/test-order-id", {
  method: "DELETE", headers: role ? { Authorization: `Bearer ${role}` } : {},
}));
beforeEach(() => { deleteMany.mockClear(); deleteMany.mockResolvedValue({ count: 1 }); });

test("unauthenticated requests cannot delete orders", async () => {
  expect((await remove()).status).toBe(401);
  expect(deleteMany).not.toHaveBeenCalled();
});
test("customers cannot delete orders", async () => {
  expect((await remove("CUSTOMER")).status).toBe(403);
  expect(deleteMany).not.toHaveBeenCalled();
});
for (const role of ["ADMIN", "STAFF"]) test(`${role} can delete exactly the requested order`, async () => {
  const response = await remove(role);
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ success: true });
  expect(deleteMany).toHaveBeenCalledTimes(1);
  expect(deleteMany).toHaveBeenCalledWith({ where: { id: "test-order-id" } });
});
test("missing or already deleted orders return 404", async () => {
  deleteMany.mockResolvedValue({ count: 0 });
  const response = await remove("ADMIN");
  expect(response.status).toBe(404);
  expect(await response.json()).toEqual({ error: "Order not found." });
});
