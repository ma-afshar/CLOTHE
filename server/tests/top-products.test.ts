import { expect, test } from "bun:test";
import { rankTopProducts } from "../src/top-products";

const group = (productId: string, currency: "USD" | "IRT", total: number, quantity = 1, productName = productId) => ({
  productId, productName, currency, _sum: { quantity, total },
});

test("mixed currency sales of one product are normalized before adding", () => {
  const [product] = rankTopProducts([group("bag", "USD", 25, 2), group("bag", "IRT", 1500000, 1)]);
  expect(product).toEqual({ id: "bag", name: "bag", sales: 3, revenue: 40 });
  expect(product!.revenue * 100000).toBe(4000000);
});
test("equal sales are ranked by normalized revenue and limited to four products", () => {
  const result = rankTopProducts([
    group("a", "USD", 50), group("b", "IRT", 1000000),
    group("c", "USD", 40), group("d", "USD", 30), group("e", "USD", 20),
  ]);
  expect(result.map((product) => product.id)).toEqual(["a", "c", "d", "e"]);
});
test("higher sales rank ahead of higher revenue after all currency groups are merged", () => {
  const result = rankTopProducts([
    group("expensive", "USD", 1000, 1),
    group("popular", "USD", 10, 3), group("popular", "IRT", 1000000, 3),
    group("second", "USD", 30, 5), group("third", "USD", 40, 4),
    group("fourth", "USD", 50, 2),
  ]);
  expect(result.map((product) => product.id)).toEqual(["popular", "second", "third", "fourth"]);
  expect(result.map((product) => product.sales)).toEqual([6, 5, 4, 2]);
});
test("renamed product rows are merged using their product ID", () => {
  expect(rankTopProducts([group("a", "USD", 10, 1, "Old name"), group("a", "USD", 20, 2, "New name")]))
    .toMatchObject([{ id: "a", sales: 3, revenue: 30 }]);
});
test("empty sales are empty and fractional USD totals are preserved", () => {
  expect(rankTopProducts([])).toEqual([]);
  expect(rankTopProducts([group("a", "IRT", 1250000)])[0]?.revenue).toBe(12.5);
});
