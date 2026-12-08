import { Elysia, t } from "elysia";
import { prisma } from "../db/prisma";
import { ProductStatus, UserRole } from "../generated/prisma/enums";
import { authenticatedUser } from "../auth";

const money = (value: { toString(): string } | null | undefined) => Number(value?.toString() ?? 0);
const serializeProduct = (product: any) => ({
  id: product.id, name: product.name, nameFa: product.nameFa ?? null, slug: product.slug, description: product.description, descriptionFa: product.descriptionFa ?? null, brand: product.brand,
  featured: product.featured, image: product.images?.[0]?.url ?? null, categories: product.categories?.map((item: any) => item.category.name) ?? [],
  variants: product.variants?.filter((variant: any) => variant.isActive).map((variant: any) => ({ id: variant.id, sku: variant.sku, title: variant.title, color: variant.color, size: variant.size, price: money(variant.price), compareAtPrice: variant.compareAtPrice ? money(variant.compareAtPrice) : null, stock: variant.stock })) ?? [],
});

const productInclude = { variants: true, images: { orderBy: { position: "asc" as const } }, categories: { include: { category: true } } };

export const storeRoutes = new Elysia({ prefix: "/api/store" })
  .post("/orders", async ({ body, headers, set }) => {
    const user = await authenticatedUser(headers.authorization);
    if (!user || user.role !== UserRole.CUSTOMER) { set.status = 401; return { error: "Please sign in with a customer account before placing an order." }; }
    const requested = new Map(body.items.map((item) => [item.variantId, item.quantity]));
    const variants = await prisma.productVariant.findMany({ where: { id: { in: [...requested.keys()] }, isActive: true }, include: { product: true } });
    if (variants.length !== requested.size) { set.status = 422; return { error: "One or more items are no longer available." }; }
    for (const variant of variants) if (variant.stock < (requested.get(variant.id) ?? 0)) { set.status = 409; return { error: `${variant.product.name} does not have enough stock.` }; }
    const baseSubtotal = variants.reduce((sum, variant) => sum + money(variant.price) * (requested.get(variant.id) ?? 0), 0);
    const currencyRate = body.currency === "IRT" ? 100000 : 1;
    const subtotal = baseSubtotal * currencyRate;
    const shippingTotal = (baseSubtotal >= 200 ? 0 : 15) * currencyRate;
    const orderNumber = `MS-${Date.now().toString(36).toUpperCase()}-${crypto.randomUUID().slice(0, 4).toUpperCase()}`;
    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({ data: {
        number: orderNumber, userId: user.id, email: user.email, currency: body.currency, subtotal, shippingTotal, grandTotal: subtotal + shippingTotal,
        customerNote: body.note?.trim() || null, shippingAddress: body.shippingAddress,
        items: { create: variants.map((variant) => ({ productId: variant.productId, variantId: variant.id, productName: variant.product.name, variantName: variant.title, sku: variant.sku, quantity: requested.get(variant.id)!, unitPrice: money(variant.price) * currencyRate, total: money(variant.price) * currencyRate * requested.get(variant.id)! })) },
      }, include: { items: true } });
      for (const variant of variants) await tx.productVariant.update({ where: { id: variant.id }, data: { stock: { decrement: requested.get(variant.id)! } } });
      return created;
    });
    set.status = 201;
    return { order: { id: order.id, number: order.number, status: order.status, grandTotal: money(order.grandTotal), currency: order.currency, placedAt: order.placedAt } };
}, { body: t.Object({ currency: t.Union([t.Literal("USD"), t.Literal("IRT")]), note: t.Optional(t.String({ maxLength: 500 })), items: t.Array(t.Object({ variantId: t.String(), quantity: t.Integer({ minimum: 1, maximum: 20 }) }), { minItems: 1, maxItems: 50 }), shippingAddress: t.Object({ firstName: t.String({ minLength: 2 }), lastName: t.String({ minLength: 1, pattern: "\\S" }), phone: t.String({ minLength: 5 }), country: t.String({ minLength: 2 }), state: t.Optional(t.String()), city: t.String({ minLength: 2 }), postalCode: t.String({ minLength: 3 }), line1: t.String({ minLength: 4 }), line2: t.Optional(t.String()) }) }) })
  .get("/orders", async ({ headers, set }) => {
    const user = await authenticatedUser(headers.authorization);
    if (!user || user.role !== UserRole.CUSTOMER) { set.status = 401; return { error: "Customer authentication required." }; }
    const orders = await prisma.order.findMany({ where: { userId: user.id }, orderBy: { placedAt: "desc" }, include: { items: true } });
    return { orders: orders.map((order) => ({ id: order.id, number: order.number, status: order.status, grandTotal: money(order.grandTotal), currency: order.currency, placedAt: order.placedAt, itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0) })) };
  })
  .get("/home", async () => {
    await prisma.homepageSection.upsert({
      where: { key: "announcement" },
      update: { isActive: true },
      create: {
        key: "announcement",
        title: "FREE SHIPPING ON ORDERS OVER 20 MILLION TOMANS — RETURNS WITHIN 30 DAYS",
        metadata: { titleFaEncoded: encodeURIComponent("ارسال رایگان برای خریدهای بالای ۲۰ میلیون تومان — بازگشت کالا تا ۳۰ روز") },
        position: -1,
        isActive: true,
      },
    });
    const [sections, placements, categories] = await Promise.all([
      prisma.homepageSection.findMany({ where: { isActive: true }, orderBy: { position: "asc" } }),
      prisma.productPlacement.findMany({ where: { isActive: true, product: { status: ProductStatus.ACTIVE } }, orderBy: [{ section: "asc" }, { position: "asc" }], include: { product: { include: productInclude } } }),
      prisma.category.findMany({ where: { isActive: true }, orderBy: { position: "asc" }, include: { _count: { select: { products: true } } } }),
    ]);
    return { sections, categories, placements: placements.map((item) => ({ id: item.id, section: item.section, position: item.position, product: serializeProduct(item.product) })) };
  })
  .get("/categories", () => prisma.category.findMany({ where: { isActive: true }, orderBy: { position: "asc" }, include: { _count: { select: { products: true } } } }))
  .get("/products", async ({ query }) => {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
    const categoryNames = [query.audience, query.type].filter(Boolean) as string[];
    const where: any = {
      status: ProductStatus.ACTIVE,
      ...(query.search ? { OR: [{ name: { contains: query.search, mode: "insensitive" } }, { nameFa: { contains: query.search, mode: "insensitive" } }, { description: { contains: query.search, mode: "insensitive" } }] } : {}),
      ...(query.brand ? { brand: { equals: query.brand, mode: "insensitive" } } : {}),
      ...(categoryNames.length ? { AND: categoryNames.map((name) => ({ categories: { some: { category: { name: { equals: name, mode: "insensitive" } } } } })) } : {}),
      ...((query.color || query.size || query.maxPrice) ? { variants: { some: { isActive: true, ...(query.color ? { color: { equals: query.color, mode: "insensitive" } } : {}), ...(query.size ? { size: { equals: query.size, mode: "insensitive" } } : {}), ...(query.maxPrice ? { price: { lte: Number(query.maxPrice) } } : {}) } } } : {}),
    };
    const [items, total] = await Promise.all([
      prisma.product.findMany({ where, skip: (page - 1) * limit, take: limit, orderBy: [{ featured: "desc" }, { createdAt: "desc" }], include: productInclude }),
      prisma.product.count({ where }),
    ]);
    return { items: items.map(serializeProduct), pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
  }, { query: t.Object({ page: t.Optional(t.String()), limit: t.Optional(t.String()), search: t.Optional(t.String()), audience: t.Optional(t.String()), type: t.Optional(t.String()), brand: t.Optional(t.String()), color: t.Optional(t.String()), size: t.Optional(t.String()), maxPrice: t.Optional(t.String()) }) })
  .get("/products/:slug", async ({ params, set }) => {
    const product = await prisma.product.findFirst({ where: { slug: params.slug, status: ProductStatus.ACTIVE }, include: productInclude });
    if (!product) { set.status = 404; return { error: "Product not found." }; }
    return serializeProduct(product);
  });
