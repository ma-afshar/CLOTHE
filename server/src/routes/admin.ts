import { Elysia, t } from "elysia";
import { prisma } from "../db/prisma";
import { authenticatedUser, isAdmin } from "../auth";
import { rankTopProducts } from "../top-products";
import { allowedNextStatuses, canTransition, statusEffects } from "../order-status";
import { HomepagePlacementSection, InventoryMovementType, OrderStatus, PaymentStatus, ProductStatus, ShipmentStatus, UserRole } from "../generated/prisma/enums";

const MAX_HOMEPAGE_IMAGE_CHARS = 3_500_000;
const MAX_HERO_IMAGES = 10;
const isInternalLink = (value: string) => /^(#[A-Za-z0-9_-]*|\/(?!\/)[^\s\\]*)$/.test(value);
const isSafeImage = (value: string) => /^data:image\/(png|jpe?g|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/.test(value) || /^(https?:\/\/[^\s]+|\/(?!\/)[^\s\\]+)$/.test(value);
const hasPersianLetters = (value: string) => /[؀-ۿ]/.test(value);
const money = (value: { toString(): string } | null | undefined) => Number(value?.toString() ?? 0);
const publicUserSelect = { id: true, email: true, firstName: true, lastName: true, firstNameFa: true, lastNameFa: true, role: true, isActive: true, avatarUrl: true } as const;
const pagination = (page?: string, limit?: string) => {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));
  return { page: safePage, limit: safeLimit, skip: (safePage - 1) * safeLimit };
};

export const adminRoutes = new Elysia({ prefix: "/api/admin" })
  .derive(async ({ headers }) => ({ adminUser: await authenticatedUser(headers.authorization) }))
  .onBeforeHandle(({ adminUser, set }) => {
    if (!adminUser) { set.status = 401; return { error: "Authentication required." }; }
    if (!isAdmin(adminUser.role)) { set.status = 403; return { error: "Administrator access required." }; }
  })
  .patch("/account/password", async ({ adminUser, body, set }) => {
    if (!adminUser?.passwordHash || !await Bun.password.verify(body.currentPassword, adminUser.passwordHash)) {
      set.status = 422;
      return { error: "Current password is incorrect." };
    }
    if (body.currentPassword === body.newPassword) {
      set.status = 422;
      return { error: "New password must be different from the current password." };
    }
    const passwordHash = await Bun.password.hash(body.newPassword);
    await prisma.user.update({ where: { id: adminUser.id }, data: { passwordHash } });
    return { success: true };
  }, { body: t.Object({ currentPassword: t.String(), newPassword: t.String({ minLength: 8, maxLength: 200 }) }) })
  .patch("/account/email", async ({ adminUser, body, set }) => {
    const email = body.email.trim().toLowerCase();
    const duplicate = await prisma.user.findFirst({ where: { email, role: { in: [UserRole.ADMIN, UserRole.STAFF] }, id: { not: adminUser!.id } } });
    if (duplicate) {
      set.status = 409;
      return { error: "An account with this email already exists." };
    }
    const user = await prisma.user.update({ where: { id: adminUser!.id }, data: { email }, select: { id: true, email: true, firstName: true, lastName: true, role: true } });
    return { user };
  }, { body: t.Object({ email: t.String({ format: "email", maxLength: 254 }) }) })
  .get("/accounts", async () => {
    const now = new Date();
    const recentlyActiveAt = new Date(now.getTime() - 5 * 60 * 1000);
    const accounts = await prisma.user.findMany({
      where: { role: { in: [UserRole.ADMIN, UserRole.STAFF] } },
      orderBy: [{ role: "asc" }, { createdAt: "asc" }],
      select: {
        ...publicUserSelect,
        sessions: {
          where: { expiresAt: { gt: now }, lastUsedAt: { gte: recentlyActiveAt } },
          select: { id: true },
          take: 1,
        },
      },
    });
    return accounts.map(({ sessions, ...account }) => ({ ...account, isOnline: account.isActive && sessions.length > 0 }));
  })
  .post("/accounts", async ({ adminUser, body, set }) => {
    if (adminUser?.role !== UserRole.ADMIN) {
      set.status = 403;
      return { error: "Only an administrator can add another administrator." };
    }
    const firstName = body.firstName.trim().normalize("NFKC");
    const lastName = body.lastName.trim().normalize("NFKC");
    const firstNameFa = body.firstNameFa.trim().normalize("NFKC");
    const lastNameFa = body.lastNameFa.trim().normalize("NFKC");
    if (!firstName || !lastName || !firstNameFa || !lastNameFa) {
      set.status = 422;
      return { error: "English and Persian first and last names are required." };
    }
    if (hasPersianLetters(firstName) || hasPersianLetters(lastName)) {
      set.status = 422;
      return { error: "The English name must not contain Persian letters." };
    }
    if (!hasPersianLetters(firstNameFa) || !hasPersianLetters(lastNameFa)) {
      set.status = 422;
      return { error: "The Persian name must be written in Persian letters." };
    }
    const email = body.email.trim().toLowerCase();
    if (await prisma.user.findFirst({ where: { email, role: { in: [UserRole.ADMIN, UserRole.STAFF] } } })) {
      set.status = 409;
      return { error: "An account with this email already exists." };
    }
    const passwordHash = await Bun.password.hash(body.password);
    const user = await prisma.user.create({
      data: { email, firstName, lastName, firstNameFa, lastNameFa, passwordHash, role: UserRole.ADMIN, isActive: true },
      select: publicUserSelect,
    });
    set.status = 201;
    return { user };
  }, { body: t.Object({ firstName: t.String({ maxLength: 60 }), lastName: t.String({ maxLength: 60 }), firstNameFa: t.String({ maxLength: 60 }), lastNameFa: t.String({ maxLength: 60 }), email: t.String({ format: "email", maxLength: 254 }), password: t.String({ minLength: 8, maxLength: 200 }) }) })
  .patch("/accounts/:id", async ({ adminUser, params, body, set }) => {
    const account = await prisma.user.findFirst({ where: { id: params.id, role: { in: [UserRole.ADMIN, UserRole.STAFF] } } });
    if (!account) { set.status = 404; return { error: "Administrator account not found." }; }
    if (adminUser?.role !== UserRole.ADMIN && adminUser?.id !== account.id) {
      set.status = 403;
      return { error: "You can only edit your own administrator account." };
    }
    const firstName = body.firstName.trim().normalize("NFKC");
    const lastName = body.lastName.trim().normalize("NFKC");
    const firstNameFa = body.firstNameFa.trim().normalize("NFKC");
    const lastNameFa = body.lastNameFa.trim().normalize("NFKC");
    if (!firstName || !lastName || !firstNameFa || !lastNameFa) { set.status = 422; return { error: "English and Persian first and last names are required." }; }
    if (hasPersianLetters(firstName) || hasPersianLetters(lastName)) { set.status = 422; return { error: "The English name must not contain Persian letters." }; }
    if (!hasPersianLetters(firstNameFa) || !hasPersianLetters(lastNameFa)) { set.status = 422; return { error: "The Persian name must be written in Persian letters." }; }
    const email = body.email.trim().toLowerCase();
    if (await prisma.user.findFirst({ where: { email, role: { in: [UserRole.ADMIN, UserRole.STAFF] }, id: { not: account.id } } })) {
      set.status = 409;
      return { error: "An account with this email already exists." };
    }
    const passwordHash = body.password ? await Bun.password.hash(body.password) : undefined;
    const user = await prisma.user.update({
      where: { id: account.id },
      data: { firstName, lastName, firstNameFa, lastNameFa, email, ...(passwordHash ? { passwordHash } : {}) },
      select: publicUserSelect,
    });
    return { user };
  }, { body: t.Object({ firstName: t.String({ maxLength: 60 }), lastName: t.String({ maxLength: 60 }), firstNameFa: t.String({ maxLength: 60 }), lastNameFa: t.String({ maxLength: 60 }), email: t.String({ format: "email", maxLength: 254 }), password: t.Optional(t.Union([t.Literal(""), t.String({ minLength: 8, maxLength: 200 })])) }) })
  .delete("/accounts/:id", async ({ adminUser, params, set }) => {
    if (adminUser?.role !== UserRole.ADMIN) {
      set.status = 403;
      return { error: "Only an administrator can delete another administrator." };
    }
    if (params.id === adminUser.id) {
      set.status = 422;
      return { error: "You cannot delete your own administrator account." };
    }
    const account = await prisma.user.findFirst({ where: { id: params.id, role: { in: [UserRole.ADMIN, UserRole.STAFF] } } });
    if (!account) {
      set.status = 404;
      return { error: "Administrator account not found." };
    }
    await prisma.user.delete({ where: { id: account.id } });
    set.status = 204;
  })
  .get("/dashboard", async ({ query }) => {
    const days = Number(query.days ?? "30");
    const monthStart = new Date();
    monthStart.setDate(monthStart.getDate() - (days - 1));
    monthStart.setHours(0, 0, 0, 0);

    const [revenue, orderCount, customers, activeProducts, metrics, recentOrders, topProducts, variants] = await Promise.all([
      prisma.order.aggregate({ where: { paymentStatus: PaymentStatus.PAID, placedAt: { gte: monthStart } }, _sum: { grandTotal: true } }),
      prisma.order.count({ where: { placedAt: { gte: monthStart } } }),
      prisma.user.count({ where: { isActive: true, role: UserRole.CUSTOMER } }),
      prisma.product.count({ where: { status: ProductStatus.ACTIVE } }),
      prisma.dailyMetric.findMany({ where: { date: { gte: monthStart } }, orderBy: { date: "asc" } }),
      prisma.order.findMany({ take: 5, orderBy: { placedAt: "desc" }, include: { user: { select: publicUserSelect }, items: { take: 1 } } }),
      Promise.all((["USD", "IRT"] as const).map(async (currency) => {
        const groups = await prisma.orderItem.groupBy({
          by: ["productId", "productName"],
          where: { productId: { not: null }, order: { paymentStatus: PaymentStatus.PAID, currency, placedAt: { gte: monthStart } } },
          _sum: { quantity: true, total: true },
        });
        return groups.map((group) => ({ ...group, currency }));
      })).then((groups) => rankTopProducts(groups.flat())),
      prisma.productVariant.findMany({ select: { stock: true, lowStockThreshold: true } }),
    ]);

    return {
      metrics: { revenue: money(revenue._sum.grandTotal), orders: orderCount, customers, activeProducts, conversionRate: 85 },
      revenueSeries: metrics.map((item) => ({ date: item.date, revenue: money(item.netRevenue) })),
      recentOrders: recentOrders.map((order) => ({ id: order.id, number: order.number, customer: order.user ? `${order.user.firstName} ${order.user.lastName}` : order.email, customerFa: order.user?.firstNameFa && order.user?.lastNameFa ? `${order.user.firstNameFa} ${order.user.lastNameFa}` : null, product: order.items[0]?.productName ?? "—", total: money(order.grandTotal), currency: order.currency, status: order.status, paymentStatus: order.paymentStatus, placedAt: order.placedAt })),
      topProducts,
      inventory: {
        inStock: variants.filter((item) => item.stock > item.lowStockThreshold).length,
        lowStock: variants.filter((item) => item.stock > 0 && item.stock <= item.lowStockThreshold).length,
        outOfStock: variants.filter((item) => item.stock === 0).length,
        total: variants.length,
      },
    };
  }, { query: t.Object({ days: t.Optional(t.Union([t.Literal("7"), t.Literal("30"), t.Literal("90")])) }) })
  .get("/products", async ({ query }) => {
    const { page, limit, skip } = pagination(query.page, query.limit);
    const search = query.search?.trim();
    const searchNames = query.searchNames?.split("|").map((name) => name.trim()).filter(Boolean) ?? [];
    const where = {
      ...(search || searchNames.length ? { OR: [...(search ? [{ name: { contains: search, mode: "insensitive" as const } }, { nameFa: { contains: search, mode: "insensitive" as const } }, { variants: { some: { sku: { contains: search, mode: "insensitive" as const } } } }, { brand: { contains: search, mode: "insensitive" as const } }] : []), ...(searchNames.length ? [{ name: { in: searchNames } }] : [])] } : {}),
      ...(query.categoryId ? { categories: { some: { categoryId: query.categoryId } } } : {}),
      ...(query.audienceCategoryId && query.productCategoryId ? { AND: [
        { categories: { some: { categoryId: query.audienceCategoryId } } },
        { categories: { some: { categoryId: query.productCategoryId } } },
      ] } : query.audienceCategoryId ? { categories: { some: { categoryId: query.audienceCategoryId } } } : query.productCategoryId ? { categories: { some: { categoryId: query.productCategoryId } } } : {}),
    };
    const [items, total] = await Promise.all([
      prisma.product.findMany({ where, skip, take: limit, orderBy: { createdAt: "desc" }, include: { variants: true, images: { orderBy: { position: "asc" } }, categories: { include: { category: true } } } }),
      prisma.product.count({ where }),
    ]);
    return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
  }, { query: t.Object({ page: t.Optional(t.String()), limit: t.Optional(t.String()), search: t.Optional(t.String()), searchNames: t.Optional(t.String()), categoryId: t.Optional(t.String()), audienceCategoryId: t.Optional(t.String()), productCategoryId: t.Optional(t.String()) }) })
  .post("/products", async ({ body, set }) => {
    if (!body.nameFa?.trim()) { set.status = 422; return { error: "The Persian product name is required." }; }
    if (hasPersianLetters(body.name)) { set.status = 422; return { error: "The English product name must not contain Persian letters." }; }
    if (body.descriptionFa?.trim() && !hasPersianLetters(body.descriptionFa)) { set.status = 422; return { error: "The Persian description must be written in Persian letters." }; }
    if (body.nameFa?.trim() && !hasPersianLetters(body.nameFa)) { set.status = 422; return { error: "The Persian product name must be written in Persian letters." }; }
    if (body.imageUrl && (body.imageUrl.length > MAX_HOMEPAGE_IMAGE_CHARS || !isSafeImage(body.imageUrl.trim()))) { set.status = 422; return { error: "Product image is invalid or too large." }; }
    if (await prisma.product.findUnique({ where: { slug: body.slug } })) { set.status = 409; return { error: "A product with this slug already exists." }; }
    if (await prisma.productVariant.findUnique({ where: { sku: body.sku } })) { set.status = 409; return { error: "SKU already exists." }; }
    if (body.categoryIds?.length) {
      const categoryCount = await prisma.category.count({ where: { id: { in: [...new Set(body.categoryIds)] } } });
      if (categoryCount !== new Set(body.categoryIds).size) { set.status = 422; return { error: "One or more categories are invalid." }; }
    }
    const product = await prisma.product.create({
      data: { name: body.name, nameFa: body.nameFa?.trim() || null, slug: body.slug, description: body.description, descriptionFa: body.descriptionFa?.trim() || null, brand: body.brand ?? "Madar Style", status: body.status ?? ProductStatus.DRAFT, featured: body.featured ?? false, publishedAt: body.status === ProductStatus.ACTIVE ? new Date() : null, variants: { create: [{ sku: body.sku, title: body.variantTitle ?? "Default", price: body.price, stock: body.stock ?? 0, color: body.color, size: body.size }] }, images: body.imageUrl ? { create: [{ url: body.imageUrl.trim(), alt: body.name, position: 0 }] } : undefined, categories: body.categoryIds?.length ? { create: body.categoryIds.map((categoryId) => ({ categoryId })) } : undefined },
      include: { variants: true, images: true, categories: { include: { category: true } } },
    });
    set.status = 201;
    return product;
  }, { body: t.Object({ name: t.String({ minLength: 2 }), nameFa: t.Optional(t.String()), slug: t.String({ minLength: 2 }), description: t.Optional(t.String()), descriptionFa: t.Optional(t.String()), brand: t.Optional(t.String()), status: t.Optional(t.Enum(ProductStatus)), featured: t.Optional(t.Boolean()), sku: t.String({ minLength: 2 }), variantTitle: t.Optional(t.String()), price: t.Number({ exclusiveMinimum: 0 }), stock: t.Optional(t.Integer({ minimum: 0 })), color: t.Optional(t.String()), size: t.Optional(t.String()), imageUrl: t.Optional(t.String()), categoryIds: t.Optional(t.Array(t.String())) }) })
  .get("/orders", async ({ query }) => {
    const { page, limit, skip } = pagination(query.page, query.limit ?? "10");
    const search = query.search?.trim();
    const insensitive = "insensitive" as const;
    const where = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.paymentStatus ? { paymentStatus: query.paymentStatus } : {}),
      ...(search ? { OR: [
        { number: { contains: search, mode: insensitive } },
        { email: { contains: search, mode: insensitive } },
        { user: { is: { OR: [{ firstName: { contains: search, mode: insensitive } }, { lastName: { contains: search, mode: insensitive } }, { firstNameFa: { contains: search, mode: insensitive } }, { lastNameFa: { contains: search, mode: insensitive } }] } } },
        { items: { some: { OR: [{ productName: { contains: search, mode: insensitive } }, { sku: { contains: search, mode: insensitive } }, { product: { is: { nameFa: { contains: search, mode: insensitive } } } }] } } },
      ] } : {}),
    };
    const [items, total] = await Promise.all([
      prisma.order.findMany({ where, skip, take: limit, orderBy: { placedAt: "desc" }, include: { user: { select: publicUserSelect }, items: { include: { product: { select: { nameFa: true } } } }, payments: true, shipment: true } }),
      prisma.order.count({ where }),
    ]);
    return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
  }, { query: t.Object({ page: t.Optional(t.String()), limit: t.Optional(t.String()), status: t.Optional(t.Enum(OrderStatus)), paymentStatus: t.Optional(t.Enum(PaymentStatus)), search: t.Optional(t.String()) }) })
  .patch("/orders/:id/status", async ({ params, body, set }) => {
    const order = await prisma.order.findUnique({ where: { id: params.id }, include: { items: true } });
    if (!order) { set.status = 404; return { error: "Order not found." }; }
    if (!canTransition(order.status, body.status)) {
      set.status = 409;
      return { error: "This order status change is not allowed.", allowed: allowedNextStatuses(order.status) };
    }
    const effects = statusEffects(order.status, body.status, order.paymentStatus);
    return prisma.$transaction(async (tx) => {
      // The status check is repeated inside the update so two admins cannot apply the same change twice.
      const moved = await tx.order.updateMany({ where: { id: order.id, status: order.status }, data: { status: body.status, ...(effects.paymentStatus ? { paymentStatus: effects.paymentStatus } : {}) } });
      if (!moved.count) { set.status = 409; return { error: "The order was changed by someone else. Reload and try again." }; }
      if (effects.paymentStatus) await tx.payment.updateMany({ where: { orderId: order.id }, data: { status: effects.paymentStatus } });
      if (effects.restoreStock) {
        for (const item of order.items) {
          if (!item.variantId) continue;
          const variant = await tx.productVariant.update({ where: { id: item.variantId }, data: { stock: { increment: item.quantity } } });
          await tx.inventoryMovement.create({ data: { variantId: item.variantId, type: InventoryMovementType.RETURN, quantity: item.quantity, balance: variant.stock, reference: order.number, note: `Order ${order.number} ${body.status.toLowerCase()}` } });
        }
      }
      return tx.order.findUnique({ where: { id: order.id }, include: { user: { select: publicUserSelect }, items: true, payments: true, shipment: true } });
    });
  }, { body: t.Object({ status: t.Enum(OrderStatus) }) })
  .delete("/orders/:id", async ({ params, set }) => {
    // Order items, payments and shipment are removed by the schema's cascading relations.
    const result = await prisma.order.deleteMany({ where: { id: params.id } });
    if (!result.count) { set.status = 404; return { error: "Order not found." }; }
    return { success: true };
  })
  .get("/categories", () => prisma.category.findMany({ orderBy: [{ position: "asc" }, { name: "asc" }], include: { children: true, _count: { select: { products: true } } } }))
  .get("/inventory/low-stock", async () => {
    const variants = await prisma.productVariant.findMany({ orderBy: { stock: "asc" }, include: { product: true } });
    return variants.filter((item) => item.stock <= item.lowStockThreshold);
  })
  .get("/products/:id", async ({ params, set }) => {
    const item = await prisma.product.findUnique({ where: { id: params.id }, include: { variants: true, images: { orderBy: { position: "asc" } }, categories: { include: { category: true } }, placements: true } });
    if (!item) { set.status = 404; return { error: "Product not found." }; }
    return item;
  })
  .put("/products/:id", async ({ params, body, set }) => {
    if (body.descriptionFa?.trim() && !hasPersianLetters(body.descriptionFa)) { set.status = 422; return { error: "The Persian description must be written in Persian letters." }; }
    if (body.nameFa?.trim() && !hasPersianLetters(body.nameFa)) { set.status = 422; return { error: "The Persian product name must be written in Persian letters." }; }
    const existing = await prisma.product.findUnique({ where: { id: params.id } });
    if (!existing) { set.status = 404; return { error: "Product not found." }; }
    if (body.slug !== existing.slug) { set.status = 422; return { error: "The product slug cannot be changed after creation." }; }
    return prisma.$transaction(async (tx) => {
      await tx.productCategory.deleteMany({ where: { productId: params.id } });
      return tx.product.update({ where: { id: params.id }, data: { name: body.name, ...(body.nameFa !== undefined ? { nameFa: body.nameFa.trim() || null } : {}), ...(body.descriptionFa !== undefined ? { descriptionFa: body.descriptionFa.trim() || null } : {}), slug: body.slug, description: body.description, brand: body.brand, status: body.status, featured: body.featured, publishedAt: body.status === ProductStatus.ACTIVE ? existing.publishedAt ?? new Date() : null, categories: body.categoryIds?.length ? { create: body.categoryIds.map((categoryId) => ({ categoryId })) } : undefined }, include: { variants: true, categories: { include: { category: true } } } });
    });
  }, { body: t.Object({ name: t.String({ minLength: 2 }), nameFa: t.Optional(t.String()), slug: t.String({ minLength: 2 }), description: t.Optional(t.String()), descriptionFa: t.Optional(t.String()), brand: t.String({ minLength: 1 }), status: t.Enum(ProductStatus), featured: t.Boolean(), categoryIds: t.Array(t.String()) }) })
  .delete("/products/:id", async ({ params, set }) => {
    const existing = await prisma.product.findUnique({ where: { id: params.id } });
    if (!existing) { set.status = 404; return { error: "Product not found." }; }
    const restoring = existing.status === ProductStatus.ARCHIVED;
    return prisma.product.update({ where: { id: params.id }, data: { status: restoring ? ProductStatus.ACTIVE : ProductStatus.ARCHIVED, publishedAt: restoring ? existing.publishedAt ?? new Date() : null } });
  })
  .post("/products/:id/images", async ({ params, body, set }) => {
    if (body.url.length > MAX_HOMEPAGE_IMAGE_CHARS || !isSafeImage(body.url.trim())) { set.status = 422; return { error: "Product image is invalid or too large." }; }
    if (!await prisma.product.findUnique({ where: { id: params.id } })) { set.status = 404; return { error: "Product not found." }; }
    set.status = 201;
    return prisma.productImage.create({ data: { productId: params.id, url: body.url, alt: body.alt, position: body.position ?? 0 } });
  }, { body: t.Object({ url: t.String({ minLength: 1 }), alt: t.Optional(t.String()), position: t.Optional(t.Integer({ minimum: 0 })) }) })
  .patch("/images/:id", async ({ params, body, set }) => {
    if (body.url !== undefined && (body.url.length > MAX_HOMEPAGE_IMAGE_CHARS || !isSafeImage(body.url.trim()))) { set.status = 422; return { error: "Product image is invalid or too large." }; }
    if (!await prisma.productImage.findUnique({ where: { id: params.id } })) { set.status = 404; return { error: "Image not found." }; }
    return prisma.productImage.update({ where: { id: params.id }, data: body });
  }, { body: t.Object({ url: t.Optional(t.String({ minLength: 1 })), alt: t.Optional(t.Nullable(t.String())), position: t.Optional(t.Integer({ minimum: 0 })) }) })
  .delete("/images/:id", async ({ params, set }) => {
    if (!await prisma.productImage.findUnique({ where: { id: params.id } })) { set.status = 404; return { error: "Image not found." }; }
    await prisma.productImage.delete({ where: { id: params.id } });
    set.status = 204;
  })
  .post("/products/:id/variants", async ({ params, body, set }) => {
    if (!await prisma.product.findUnique({ where: { id: params.id } })) { set.status = 404; return { error: "Product not found." }; }
    if (await prisma.productVariant.findUnique({ where: { sku: body.sku } })) { set.status = 409; return { error: "SKU already exists." }; }
    set.status = 201;
    return prisma.productVariant.create({ data: { productId: params.id, sku: body.sku, title: body.title, color: body.color, size: body.size, price: body.price, compareAtPrice: body.compareAtPrice, stock: body.stock, lowStockThreshold: body.lowStockThreshold ?? 5 } });
  }, { body: t.Object({ sku: t.String({ minLength: 2 }), title: t.String({ minLength: 1 }), color: t.Optional(t.String()), size: t.Optional(t.String()), price: t.Number({ minimum: 0 }), compareAtPrice: t.Optional(t.Number({ minimum: 0 })), stock: t.Integer({ minimum: 0 }), lowStockThreshold: t.Optional(t.Integer({ minimum: 0 })) }) })
  .patch("/variants/:id", async ({ params, body, set }) => {
    if (!await prisma.productVariant.findUnique({ where: { id: params.id } })) { set.status = 404; return { error: "Variant not found." }; }
    return prisma.productVariant.update({ where: { id: params.id }, data: body });
  }, { body: t.Object({ title: t.Optional(t.String()), color: t.Optional(t.Nullable(t.String())), size: t.Optional(t.Nullable(t.String())), price: t.Optional(t.Number({ minimum: 0 })), compareAtPrice: t.Optional(t.Nullable(t.Number({ minimum: 0 }))), stock: t.Optional(t.Integer({ minimum: 0 })), lowStockThreshold: t.Optional(t.Integer({ minimum: 0 })), isActive: t.Optional(t.Boolean()) }) })
  .post("/variants/:id/adjust-stock", async ({ params, body, set }) => {
    const variant = await prisma.productVariant.findUnique({ where: { id: params.id } });
    if (!variant) { set.status = 404; return { error: "Variant not found." }; }
    const balance = variant.stock + body.quantity;
    if (balance < 0) { set.status = 422; return { error: "Stock cannot become negative." }; }
    return prisma.$transaction(async (tx) => {
      const updated = await tx.productVariant.update({ where: { id: params.id }, data: { stock: balance } });
      await tx.inventoryMovement.create({ data: { variantId: params.id, type: InventoryMovementType.ADJUSTMENT, quantity: body.quantity, balance, note: body.note } });
      return updated;
    });
  }, { body: t.Object({ quantity: t.Integer(), note: t.Optional(t.String()) }) })
  .post("/categories", async ({ body, set }) => {
    if (await prisma.category.findUnique({ where: { slug: body.slug } })) { set.status = 409; return { error: "Category slug already exists." }; }
    set.status = 201;
    return prisma.category.create({ data: body });
  }, { body: t.Object({ name: t.String({ minLength: 2 }), slug: t.String({ minLength: 2 }), description: t.Optional(t.String()), parentId: t.Optional(t.Nullable(t.String())), position: t.Optional(t.Integer()), isActive: t.Optional(t.Boolean()) }) })
  .put("/categories/:id", async ({ params, body, set }) => {
    if (!await prisma.category.findUnique({ where: { id: params.id } })) { set.status = 404; return { error: "Category not found." }; }
    if (body.slug && await prisma.category.findFirst({ where: { slug: body.slug, id: { not: params.id } } })) { set.status = 409; return { error: "Category slug already exists." }; }
    if (body.parentId === params.id) { set.status = 422; return { error: "A category cannot be its own parent." }; }
    return prisma.category.update({ where: { id: params.id }, data: body });
  }, { body: t.Object({ name: t.Optional(t.String({ minLength: 2 })), slug: t.Optional(t.String({ minLength: 2 })), description: t.Optional(t.Nullable(t.String())), parentId: t.Optional(t.Nullable(t.String())), position: t.Optional(t.Integer()), isActive: t.Optional(t.Boolean()) }) })
  .delete("/categories/:id", async ({ params, set }) => {
    const category = await prisma.category.findUnique({ where: { id: params.id }, include: { _count: { select: { products: true, children: true } } } });
    if (!category) { set.status = 404; return { error: "Category not found." }; }
    if (category._count.products || category._count.children) { set.status = 409; return { error: "Remove category relations before deletion." }; }
    await prisma.category.delete({ where: { id: params.id } });
    set.status = 204;
  })
  .get("/customers", async ({ query }) => {
    const { page, limit, skip } = pagination(query.page, query.limit);
    const where = { AND: [{ role: UserRole.CUSTOMER }, ...(query.search ? [{ OR: [{ email: { contains: query.search, mode: "insensitive" as const } }, { firstName: { contains: query.search, mode: "insensitive" as const } }, { lastName: { contains: query.search, mode: "insensitive" as const } }, { firstNameFa: { contains: query.search, mode: "insensitive" as const } }, { lastNameFa: { contains: query.search, mode: "insensitive" as const } }] }] : [])] };
    const now = new Date();
    const recentlyActiveAt = new Date(now.getTime() - 5 * 60 * 1000);
    const [customers, total] = await Promise.all([prisma.user.findMany({ where, skip, take: limit, orderBy: { createdAt: "desc" }, select: { ...publicUserSelect, createdAt: true, updatedAt: true, _count: { select: { orders: true, reviews: true } }, sessions: { where: { expiresAt: { gt: now }, lastUsedAt: { gte: recentlyActiveAt } }, select: { id: true }, take: 1 } } }), prisma.user.count({ where })]);
    const items = customers.map(({ sessions, ...customer }) => ({ ...customer, isOnline: customer.isActive && sessions.length > 0 }));
    return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
  }, { query: t.Object({ page: t.Optional(t.String()), limit: t.Optional(t.String()), search: t.Optional(t.String()) }) })
  .patch("/customers/:id", async ({ params, body, set }) => {
    const customer = await prisma.user.findFirst({ where: { id: params.id, role: UserRole.CUSTOMER } });
    if (!customer) { set.status = 404; return { error: "Customer not found." }; }
    const email = body.email.trim().toLowerCase();
    const firstName = body.firstName.trim().normalize("NFKC"); const lastName = body.lastName.trim().normalize("NFKC");
    const firstNameFa = body.firstNameFa.trim().normalize("NFKC"); const lastNameFa = body.lastNameFa.trim().normalize("NFKC");
    if (!firstName || !lastName || !firstNameFa || !lastNameFa) { set.status = 422; return { error: "English and Persian first and last names are required." }; }
    if (hasPersianLetters(firstName) || hasPersianLetters(lastName)) { set.status = 422; return { error: "The English name must not contain Persian letters." }; }
    if (!hasPersianLetters(firstNameFa) || !hasPersianLetters(lastNameFa)) { set.status = 422; return { error: "The Persian name must be written in Persian letters." }; }
    // Emails are unique per role (the same address may belong to both a customer and an administrator account).
    if (await prisma.user.findFirst({ where: { email, role: UserRole.CUSTOMER, id: { not: customer.id } } })) { set.status = 409; return { error: "An account with this email already exists." }; }
    return prisma.user.update({ where: { id: customer.id }, data: { firstName, lastName, firstNameFa, lastNameFa, email }, select: { ...publicUserSelect, createdAt: true, updatedAt: true } });
  }, { body: t.Object({ firstName: t.String({ minLength: 1, maxLength: 60 }), lastName: t.String({ minLength: 1, maxLength: 60 }), firstNameFa: t.String({ minLength: 1, maxLength: 60 }), lastNameFa: t.String({ minLength: 1, maxLength: 60 }), email: t.String({ format: "email", maxLength: 254 }) }) })
  .patch("/customers/:id/status", async ({ params, body, set }) => {
    if (!await prisma.user.findFirst({ where: { id: params.id, role: UserRole.CUSTOMER } })) { set.status = 404; return { error: "Customer not found." }; }
    const updated = await prisma.user.update({ where: { id: params.id }, data: { isActive: body.isActive }, select: { ...publicUserSelect, createdAt: true, updatedAt: true } });
    // A deactivated customer is signed out everywhere immediately.
    if (!body.isActive) await prisma.session.deleteMany({ where: { userId: params.id } });
    return updated;
  }, { body: t.Object({ isActive: t.Boolean() }) })
  .delete("/customers/:id", async ({ params, set }) => {
    const customer = await prisma.user.findFirst({ where: { id: params.id, role: UserRole.CUSTOMER } });
    if (!customer) { set.status = 404; return { error: "Customer not found." }; }
    await prisma.user.delete({ where: { id: customer.id } });
    set.status = 204;
  })
  .get("/discounts", async ({ query }) => {
    const productWhere = {
      status: ProductStatus.ACTIVE,
      ...(query.search ? { name: { contains: query.search, mode: "insensitive" as const } } : {}),
      ...((query.audienceCategoryId || query.productCategoryId) ? { AND: [query.audienceCategoryId, query.productCategoryId].filter(Boolean).map((categoryId) => ({ categories: { some: { categoryId } } })) } : {})
    };
    const saleVariants = await prisma.productVariant.findMany({
      where: { isActive: true, compareAtPrice: { not: null }, product: productWhere },
      orderBy: { updatedAt: "desc" },
      select: { id: true, price: true, compareAtPrice: true, product: { select: { name: true } } }
    });
    const productDiscounts = saleVariants
      .filter((variant) => variant.compareAtPrice !== null && Number(variant.compareAtPrice) > Number(variant.price))
      .map((variant) => ({
        id: `product-${variant.id}`,
        name: variant.product.name,
        code: `${Number(variant.compareAtPrice)} → ${Number(variant.price)}`,
        type: "PERCENTAGE",
        value: Math.round((1 - Number(variant.price) / Number(variant.compareAtPrice)) * 100),
        originalPrice: variant.compareAtPrice,
        salePrice: variant.price,
        isActive: true
      }));
    return productDiscounts;
  }, { query: t.Object({ search: t.Optional(t.String()), audienceCategoryId: t.Optional(t.String()), productCategoryId: t.Optional(t.String()) }) })
  .post("/discounts", async ({ body, set }) => {
    if (!Number.isInteger(body.percentage)) { set.status = 422; return { error: "Discount percentage must be a whole number." }; }
    const variant = await prisma.productVariant.findFirst({ where: { productId: body.productId, isActive: true }, orderBy: { createdAt: "asc" } });
    if (!variant) { set.status = 404; return { error: "Active product variant not found." }; }
    const originalPrice = variant.compareAtPrice && Number(variant.compareAtPrice) > Number(variant.price) ? Number(variant.compareAtPrice) : Number(variant.price);
    const price = Number((originalPrice * (1 - body.percentage / 100)).toFixed(2));
    set.status = 201;
    return prisma.productVariant.update({ where: { id: variant.id }, data: { compareAtPrice: originalPrice, price } });
  }, { body: t.Object({ productId: t.String(), percentage: t.Number({ minimum: 1, maximum: 99 }) }) })
  .patch("/discounts/:id", async ({ params, body, set }) => {
    if (params.id.startsWith("product-")) {
      const variantId = params.id.slice("product-".length);
      const variant = await prisma.productVariant.findUnique({ where: { id: variantId } });
      if (!variant) { set.status = 404; return { error: "Discounted product not found." }; }
      if (body.isActive === false) return prisma.productVariant.update({ where: { id: variantId }, data: { compareAtPrice: null } });
      if (body.percentage !== undefined) {
        if (!Number.isInteger(body.percentage)) { set.status = 422; return { error: "Discount percentage must be a whole number." }; }
        if (!variant.compareAtPrice || Number(variant.compareAtPrice) <= 0) { set.status = 422; return { error: "Original product price is missing." }; }
        const price = Number((Number(variant.compareAtPrice) * (1 - body.percentage / 100)).toFixed(2));
        return prisma.productVariant.update({ where: { id: variantId }, data: { price } });
      }
      return variant;
    }
    set.status = 404;
    return { error: "Product discount not found." };
  }, { body: t.Object({ isActive: t.Optional(t.Boolean()), percentage: t.Optional(t.Number({ minimum: 1, maximum: 99 })) }) })
  .get("/homepage", async () => {
    await prisma.homepageSection.upsert({ where: { key: "announcement" }, update: { isActive: true }, create: { key: "announcement", title: "FREE SHIPPING ON ORDERS OVER 20 MILLION TOMANS — RETURNS WITHIN 30 DAYS", metadata: { titleFaEncoded: encodeURIComponent("ارسال رایگان برای خریدهای بالای ۲۰ میلیون تومان — بازگشت کالا تا ۳۰ روز") }, position: -1, isActive: true } });
    return { sections: await prisma.homepageSection.findMany({ orderBy: { position: "asc" } }), placements: await prisma.productPlacement.findMany({ orderBy: [{ section: "asc" }, { position: "asc" }], include: { product: { include: { images: { orderBy: { position: "asc" } } } } } }), products: await prisma.product.findMany({ where: { status: ProductStatus.ACTIVE }, orderBy: { name: "asc" }, include: { images: { orderBy: { position: "asc" } } } }) };
  })
  .put("/homepage/sections/:id", async ({ params, body, set }) => {
    const section = await prisma.homepageSection.findUnique({ where: { id: params.id } });
    if (!section) { set.status = 404; return { error: "Homepage section not found." }; }
    const { titleFa, eyebrowFa, descriptionFa, ctaLabelFa, ctaUrlFa, mobileImageUrl, heroImages, heroTitleVisible, ...requestedData } = body;
    const synchronizedData = section.key === "hero" && heroImages !== undefined
      ? { ...requestedData, imageUrl: heroImages[0] ?? null }
      : requestedData;
    const lengthError = (label: string, value: string | null | undefined, max: number, required = false) => {
      if (value === undefined || value === null) return null;
      const size = value.trim().length;
      if (required && size < 1) return `${label} is required.`;
      return size > max ? `${label} must be at most ${max} characters.` : null;
    };
    const titleMax = section.key === "announcement" ? 200 : 100;
    const textError = [
      lengthError("Title", requestedData.title, titleMax, true), lengthError("Persian title", titleFa, titleMax, true),
      lengthError("Eyebrow", requestedData.eyebrow, 100), lengthError("Persian eyebrow", eyebrowFa, 100),
      lengthError("Description", requestedData.description, 500), lengthError("Persian description", descriptionFa, 500),
      lengthError("Button label", requestedData.ctaLabel, 60), lengthError("Persian button label", ctaLabelFa, 60),
    ].find(Boolean);
    if (textError) { set.status = 422; return { error: textError }; }
    for (const link of [requestedData.ctaUrl, ctaUrlFa]) {
      if (link && !isInternalLink(link.trim())) { set.status = 422; return { error: "The button link must be a page on this site (starting with # or /)." }; }
    }
    const imageValues = [requestedData.imageUrl, mobileImageUrl, ...(heroImages ?? [])].filter((value): value is string => typeof value === "string" && value.length > 0);
    if ((heroImages?.length ?? 0) > MAX_HERO_IMAGES) { set.status = 422; return { error: `The hero banner can have at most ${MAX_HERO_IMAGES} images.` }; }
    if (imageValues.some((value) => value.length > MAX_HOMEPAGE_IMAGE_CHARS)) { set.status = 413; return { error: "Each image must be smaller than 2.5 MB." }; }
    if (imageValues.some((value) => !isSafeImage(value))) { set.status = 422; return { error: "Images must be PNG, JPEG, WebP, GIF or AVIF files." }; }
    if (section.key === "announcement") {
      const invalid = (value: string | undefined) => value !== undefined && (value.trim().length < 1 || value.trim().length > 200);
      if (invalid(requestedData.title) || invalid(titleFa)) { set.status = 422; return { error: "Announcement text must be between 1 and 200 characters." }; }
    }
    if (requestedData.title !== undefined) requestedData.title = requestedData.title.trim();
    const data = section.key === "announcement" ? { ...synchronizedData, isActive: true } : synchronizedData;
    const currentMetadata = section.metadata && typeof section.metadata === "object" && !Array.isArray(section.metadata) ? section.metadata : {};
    const localizedTitle = titleFa?.trim();
    const localizedEyebrow = eyebrowFa?.trim();
    const localizedDescription = descriptionFa?.trim();
    const localizedCtaLabel = ctaLabelFa?.trim();
    const localizedCtaUrl = ctaUrlFa?.trim();
    return prisma.homepageSection.update({
      where: { id: params.id },
      data: (localizedTitle === undefined && localizedEyebrow === undefined && localizedDescription === undefined && localizedCtaLabel === undefined && localizedCtaUrl === undefined && mobileImageUrl === undefined && heroImages === undefined && heroTitleVisible === undefined)
        ? data
        : { ...data, metadata: { ...currentMetadata, ...(localizedTitle === undefined ? {} : { titleFaEncoded: encodeURIComponent(localizedTitle) }), ...(localizedEyebrow === undefined ? {} : { eyebrowFaEncoded: encodeURIComponent(localizedEyebrow) }), ...(localizedDescription === undefined ? {} : { descriptionFaEncoded: encodeURIComponent(localizedDescription) }), ...(localizedCtaLabel === undefined ? {} : { ctaLabelFaEncoded: encodeURIComponent(localizedCtaLabel) }), ...(localizedCtaUrl === undefined ? {} : { ctaUrlFaEncoded: encodeURIComponent(localizedCtaUrl) }), ...(mobileImageUrl === undefined ? {} : { mobileImageUrl }), ...(heroImages === undefined ? {} : { heroImages }), ...(heroTitleVisible === undefined ? {} : { heroTitleVisible }) } },
    });
  }, { body: t.Object({ eyebrow: t.Optional(t.Nullable(t.String())), eyebrowFa: t.Optional(t.String()), title: t.Optional(t.String()), titleFa: t.Optional(t.String()), description: t.Optional(t.Nullable(t.String())), descriptionFa: t.Optional(t.String()), imageUrl: t.Optional(t.Nullable(t.String())), mobileImageUrl: t.Optional(t.Nullable(t.String())), heroImages: t.Optional(t.Array(t.String())), heroTitleVisible: t.Optional(t.Boolean()), ctaLabel: t.Optional(t.Nullable(t.String())), ctaLabelFa: t.Optional(t.String()), ctaUrl: t.Optional(t.Nullable(t.String())), ctaUrlFa: t.Optional(t.String()), position: t.Optional(t.Integer()), isActive: t.Optional(t.Boolean()) }) })
  .post("/homepage/placements", async ({ body, set }) => {
    if (!await prisma.product.findUnique({ where: { id: body.productId }, select: { id: true } })) { set.status = 404; return { error: "Product not found." }; }
    set.status = 201;
    return prisma.productPlacement.upsert({ where: { productId_section: { productId: body.productId, section: body.section } }, update: { position: body.position, isActive: body.isActive }, create: body });
  }, { body: t.Object({ productId: t.String(), section: t.Enum(HomepagePlacementSection), position: t.Integer({ minimum: 0, maximum: 7 }), isActive: t.Boolean() }) })
  .delete("/homepage/placements/:id", async ({ params, set }) => { if (!await prisma.productPlacement.findUnique({ where: { id: params.id } })) { set.status = 404; return { error: "Homepage placement not found." }; } await prisma.productPlacement.delete({ where: { id: params.id } }); set.status = 204; })
  .get("/reviews", () => prisma.review.findMany({ orderBy: { createdAt: "desc" }, include: { user: true, product: true } }))
  .patch("/reviews/:id", async ({ params, body, set }) => {
    if (!await prisma.review.findUnique({ where: { id: params.id } })) { set.status = 404; return { error: "Review not found." }; }
    return prisma.review.update({ where: { id: params.id }, data: { isPublished: body.isPublished } });
  }, { body: t.Object({ isPublished: t.Boolean() }) })
  .get("/orders/:id", async ({ params, set }) => {
    const item = await prisma.order.findUnique({ where: { id: params.id }, include: { user: { select: publicUserSelect }, items: { include: { product: { select: { nameFa: true } } } }, payments: true, shipment: true } });
    if (!item) { set.status = 404; return { error: "Order not found." }; }
    return item;
  })
  .put("/orders/:id/shipment", async ({ params, body, set }) => {
    const order = await prisma.order.findUnique({ where: { id: params.id } });
    if (!order) { set.status = 404; return { error: "Order not found." }; }
    const trackingUrl = body.trackingUrl?.trim() || null;
    if (trackingUrl && !/^https?:\/\/[^\s]+$/.test(trackingUrl)) { set.status = 422; return { error: "The tracking link must start with http:// or https://." }; }
    const trackingNumber = body.trackingNumber?.trim() || null;
    if (trackingNumber && await prisma.shipment.findFirst({ where: { trackingNumber, orderId: { not: params.id } } })) { set.status = 409; return { error: "This tracking number is already used by another order." }; }
    const now = new Date();
    const data = { status: body.status, carrier: body.carrier?.trim() || null, trackingNumber, trackingUrl, ...(body.status === ShipmentStatus.SHIPPED || body.status === ShipmentStatus.IN_TRANSIT ? { shippedAt: now } : {}), ...(body.status === ShipmentStatus.DELIVERED ? { deliveredAt: now } : {}) };
    return prisma.shipment.upsert({ where: { orderId: params.id }, update: data, create: { orderId: params.id, ...data } });
  }, { body: t.Object({ status: t.Enum(ShipmentStatus), carrier: t.Optional(t.Nullable(t.String({ maxLength: 80 }))), trackingNumber: t.Optional(t.Nullable(t.String({ maxLength: 80 }))), trackingUrl: t.Optional(t.Nullable(t.String({ maxLength: 500 }))) }) })
  .patch("/orders/:id/note", async ({ params, body, set }) => {
    if (!await prisma.order.findUnique({ where: { id: params.id } })) { set.status = 404; return { error: "Order not found." }; }
    return prisma.order.update({ where: { id: params.id }, data: { internalNote: body.internalNote.trim() || null }, select: { id: true, internalNote: true } });
  }, { body: t.Object({ internalNote: t.String({ maxLength: 1000 }) }) });
