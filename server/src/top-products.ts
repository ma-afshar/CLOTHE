type ProductRevenueGroup = {
  productId: string | null;
  productName: string;
  currency: "USD" | "IRT";
  _sum: { quantity: number | null; total: { toString(): string } | null };
};

// The catalog uses USD as its base, with the same fixed conversion as checkout.
const TOMAN_PER_USD = 100000;

export function rankTopProducts(groups: ProductRevenueGroup[]) {
  const products = new Map<string, { id: string; name: string; sales: number; revenue: number }>();
  for (const group of groups) {
    if (!group.productId) continue;
    const product = products.get(group.productId) ?? { id: group.productId, name: group.productName, sales: 0, revenue: 0 };
    product.sales += group._sum.quantity ?? 0;
    product.revenue += Number(group._sum.total?.toString() ?? 0) / (group.currency === "IRT" ? TOMAN_PER_USD : 1);
    products.set(group.productId, product);
  }
  return [...products.values()].sort((a, b) => b.sales - a.sales || b.revenue - a.revenue || a.id.localeCompare(b.id)).slice(0, 4);
}
