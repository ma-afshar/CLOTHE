import { prisma } from "../src/db/prisma";
import { HomepagePlacementSection, OrderStatus, PaymentStatus, ProductStatus, UserRole } from "../src/generated/prisma/enums";

const categories = ["Men", "Women", "Children", "Clothing", "Bags", "Shoes", "Watches", "Accessories"];

const productSeeds = [
  { name: "Classic Oxford Shirt", slug: "classic-oxford-shirt", category: "Clothing", audience: "Men", sku: "MS-CLO-001", price: 98, compareAtPrice: 109, stock: 32, size: "M", featured: true },
  { name: "Tailored Chino Trouser", slug: "tailored-chino-trouser", category: "Clothing", audience: "Men", sku: "MS-CLO-002", price: 118, compareAtPrice: 148, stock: 25, size: "L", featured: false },
  { name: "Lightweight Bomber Jacket", slug: "lightweight-bomber-jacket", category: "Clothing", audience: "Men", sku: "MS-CLO-003", price: 185, stock: 18, size: "XL", featured: false },
  { name: "Soft Knit Cardigan", slug: "soft-knit-cardigan", category: "Clothing", audience: "Women", sku: "MS-CLO-004", price: 125, stock: 28, size: "S", featured: true },
  { name: "Relaxed Linen Dress", slug: "relaxed-linen-dress", category: "Clothing", audience: "Women", sku: "MS-CLO-005", price: 145, compareAtPrice: 179, stock: 22, size: "M", featured: false },
  { name: "Wide Leg Trousers", slug: "wide-leg-trousers", category: "Clothing", audience: "Women", sku: "MS-CLO-006", price: 112, stock: 30, size: "L", featured: false },
  { name: "Kids Cotton Hoodie", slug: "kids-cotton-hoodie", category: "Clothing", audience: "Children", sku: "MS-CLO-007", price: 64, compareAtPrice: 71, stock: 38, size: "S", featured: true },
  { name: "Junior Denim Overalls", slug: "junior-denim-overalls", category: "Clothing", audience: "Children", sku: "MS-CLO-008", price: 72, stock: 34, size: "M", featured: false },
  { name: "Playday T-Shirt", slug: "playday-t-shirt", category: "Clothing", audience: "Children", sku: "MS-CLO-009", price: 42, stock: 46, size: "L", featured: false },
  { name: "Signature Tote", slug: "signature-tote", category: "Bags", audience: "Women", sku: "MS-BAG-001", price: 220, stock: 38, featured: true },
  { name: "Structured Briefcase", slug: "structured-briefcase", category: "Bags", audience: "Men", sku: "MS-BAG-002", price: 245, compareAtPrice: 272, stock: 18, featured: true },
  { name: "Mini Crossbody", slug: "mini-crossbody", category: "Bags", audience: "Women", sku: "MS-BAG-003", price: 135, compareAtPrice: 165, stock: 31, featured: false },
  { name: "Canvas Backpack", slug: "canvas-backpack", category: "Bags", audience: "Children", sku: "MS-BAG-004", price: 95, stock: 26, featured: false },
  { name: "Leather Shoulder Bag", slug: "leather-shoulder-bag", category: "Bags", audience: "Women", sku: "MS-BAG-005", price: 198, stock: 22, featured: true },
  { name: "Travel Weekender", slug: "travel-weekender", category: "Bags", audience: "Men", sku: "MS-BAG-006", price: 280, stock: 14, featured: false },
  { name: "Kids Mini Satchel", slug: "kids-mini-satchel", category: "Bags", audience: "Children", sku: "MS-BAG-007", price: 72, stock: 35, featured: false },
  { name: "Soft Hobo Bag", slug: "soft-hobo-bag", category: "Bags", audience: "Women", sku: "MS-BAG-008", price: 165, stock: 21, featured: false },
  { name: "Utility Sling Bag", slug: "utility-sling-bag", category: "Bags", audience: "Men", sku: "MS-BAG-009", price: 115, stock: 29, featured: false },
  { name: "Junior School Bag", slug: "junior-school-bag", category: "Bags", audience: "Children", sku: "MS-BAG-010", price: 68, stock: 40, featured: false },
  { name: "Ankle Boot", slug: "ankle-boot", category: "Shoes", audience: "Women", sku: "MS-SHO-001", price: 148, stock: 31, size: "38", featured: true },
  { name: "Leather Oxford", slug: "leather-oxford", category: "Shoes", audience: "Men", sku: "MS-SHO-002", price: 175, stock: 25, size: "42", featured: true },
  { name: "Classic Court Shoe", slug: "classic-court-shoe", category: "Shoes", audience: "Women", sku: "MS-SHO-003", price: 142, stock: 18, size: "39", featured: false },
  { name: "Junior Runner", slug: "junior-runner", category: "Shoes", audience: "Children", sku: "MS-SHO-004", price: 78, compareAtPrice: 95, stock: 38, size: "32", featured: false },
  { name: "Suede Loafer", slug: "suede-loafer", category: "Shoes", audience: "Men", sku: "MS-SHO-005", price: 155, compareAtPrice: 190, stock: 20, size: "43", featured: false },
  { name: "Minimal Sneaker", slug: "minimal-sneaker", category: "Shoes", audience: "Women", sku: "MS-SHO-006", price: 125, stock: 33, size: "37", featured: true },
  { name: "Kids Chelsea Boot", slug: "kids-chelsea-boot", category: "Shoes", audience: "Children", sku: "MS-SHO-007", price: 92, stock: 24, size: "34", featured: false },
  { name: "City Derby", slug: "city-derby", category: "Shoes", audience: "Men", sku: "MS-SHO-008", price: 168, stock: 17, size: "41", featured: false },
  { name: "Satin Ballet Flat", slug: "satin-ballet-flat", category: "Shoes", audience: "Women", sku: "MS-SHO-009", price: 105, compareAtPrice: 116.67, stock: 28, size: "36", featured: false },
  { name: "Playground Trainer", slug: "playground-trainer", category: "Shoes", audience: "Children", sku: "MS-SHO-010", price: 74, stock: 42, size: "30", featured: false },
  { name: "Leather Watch", slug: "leather-watch", category: "Watches", audience: "Men", sku: "MS-WAT-001", price: 340, stock: 14, featured: true },
  { name: "Petite Gold Watch", slug: "petite-gold-watch", category: "Watches", audience: "Women", sku: "MS-WAT-002", price: 310, stock: 19, featured: true },
  { name: "Chronograph Steel", slug: "chronograph-steel", category: "Watches", audience: "Men", sku: "MS-WAT-003", price: 390, stock: 12, featured: false },
  { name: "Junior Color Watch", slug: "junior-color-watch", category: "Watches", audience: "Children", sku: "MS-WAT-004", price: 65, stock: 36, featured: false },
  { name: "Square Dial Watch", slug: "square-dial-watch", category: "Watches", audience: "Women", sku: "MS-WAT-005", price: 285, stock: 21, featured: false },
  { name: "Minimal Black Watch", slug: "minimal-black-watch", category: "Watches", audience: "Men", sku: "MS-WAT-006", price: 325, compareAtPrice: 361, stock: 16, featured: true },
  { name: "Kids Digital Watch", slug: "kids-digital-watch", category: "Watches", audience: "Children", sku: "MS-WAT-007", price: 58, stock: 44, featured: false },
  { name: "Pearl Strap Watch", slug: "pearl-strap-watch", category: "Watches", audience: "Women", sku: "MS-WAT-008", price: 295, stock: 23, featured: false },
  { name: "Heritage Automatic", slug: "heritage-automatic", category: "Watches", audience: "Men", sku: "MS-WAT-009", price: 420, stock: 9, featured: false },
  { name: "Junior Classic Watch", slug: "junior-classic-watch", category: "Watches", audience: "Children", sku: "MS-WAT-010", price: 62, stock: 32, featured: false },
  { name: "Logo Cap", slug: "logo-cap", category: "Accessories", audience: "Children", sku: "MS-ACC-001", price: 55, compareAtPrice: 70, stock: 64, featured: true },
  { name: "Silk Neck Scarf", slug: "silk-neck-scarf", category: "Accessories", audience: "Women", sku: "MS-ACC-002", price: 82, compareAtPrice: 105, stock: 30, featured: true },
  { name: "Leather Belt", slug: "leather-belt", category: "Accessories", audience: "Men", sku: "MS-ACC-003", price: 88, stock: 27, featured: false },
  { name: "Junior Beanie", slug: "junior-beanie", category: "Accessories", audience: "Children", sku: "MS-ACC-004", price: 38, stock: 48, featured: false },
  { name: "Pearl Drop Earrings", slug: "pearl-drop-earrings", category: "Accessories", audience: "Women", sku: "MS-ACC-005", price: 96, stock: 22, featured: false },
  { name: "Wool Pocket Scarf", slug: "wool-pocket-scarf", category: "Accessories", audience: "Men", sku: "MS-ACC-006", price: 72, stock: 34, featured: true },
  { name: "Kids Hair Set", slug: "kids-hair-set", category: "Accessories", audience: "Children", sku: "MS-ACC-007", price: 32, stock: 50, featured: false },
  { name: "Sculpted Sunglasses", slug: "sculpted-sunglasses", category: "Accessories", audience: "Women", sku: "MS-ACC-008", price: 115, stock: 26, featured: false },
  { name: "Classic Card Holder", slug: "classic-card-holder", category: "Accessories", audience: "Men", sku: "MS-ACC-009", price: 68, stock: 39, featured: false },
  { name: "Junior Sunglasses", slug: "junior-sunglasses", category: "Accessories", audience: "Children", sku: "MS-ACC-010", price: 42, stock: 45, featured: false },
];

async function main() {
  const categoryMap = new Map<string, string>();
  for (const [position, name] of categories.entries()) {
    const category = await prisma.category.upsert({
      where: { slug: name.toLowerCase() },
      update: { name, position, isActive: true },
      create: { name, slug: name.toLowerCase(), position, isActive: true },
    });
    categoryMap.set(name, category.id);
  }

  const productMap = new Map<string, { productId: string; variantId: string; price: number }>();
  for (const seed of productSeeds) {
    const compareAtPrice = "compareAtPrice" in seed ? seed.compareAtPrice : null;
    const product = await prisma.product.upsert({
      where: { slug: seed.slug },
      update: { name: seed.name, status: ProductStatus.ACTIVE, featured: seed.featured },
      create: {
        name: seed.name,
        slug: seed.slug,
        description: `Premium ${seed.name.toLowerCase()} from the Madar Style collection.`,
        status: ProductStatus.ACTIVE,
        featured: seed.featured,
        publishedAt: new Date(),
      },
    });
    await prisma.productCategory.upsert({
      where: { productId_categoryId: { productId: product.id, categoryId: categoryMap.get(seed.category)! } },
      update: {},
      create: { productId: product.id, categoryId: categoryMap.get(seed.category)! },
    });
    const audience = seed.audience;
    await prisma.productCategory.upsert({
      where: { productId_categoryId: { productId: product.id, categoryId: categoryMap.get(audience)! } },
      update: {},
      create: { productId: product.id, categoryId: categoryMap.get(audience)! },
    });
    const variant = await prisma.productVariant.upsert({
      where: { sku: seed.sku },
      update: { price: seed.price, compareAtPrice, stock: seed.stock, size: "size" in seed ? seed.size : null, isActive: true },
      create: { productId: product.id, sku: seed.sku, title: "Default", price: seed.price, compareAtPrice, stock: seed.stock, size: "size" in seed ? seed.size : null, lowStockThreshold: 6 },
    });
    productMap.set(seed.slug, { productId: product.id, variantId: variant.id, price: seed.price });
  }

  await prisma.product.updateMany({
    where: { slug: { in: ["wool-coat", "cashmere-sweater", "pleated-midi-skirt", "straight-trouser"] } },
    data: { status: ProductStatus.ARCHIVED, publishedAt: null },
  });

  const placementSeeds = [
    ["signature-tote", HomepagePlacementSection.WEEKLY_EDIT, 0],
    ["structured-briefcase", HomepagePlacementSection.WEEKLY_EDIT, 1],
    ["ankle-boot", HomepagePlacementSection.WEEKLY_EDIT, 2],
    ["petite-gold-watch", HomepagePlacementSection.WEEKLY_EDIT, 3],
    ["silk-neck-scarf", HomepagePlacementSection.WEEKLY_EDIT, 4],
    ["minimal-sneaker", HomepagePlacementSection.WEEKLY_EDIT, 5],
    ["leather-shoulder-bag", HomepagePlacementSection.WEEKLY_EDIT, 6],
    ["minimal-black-watch", HomepagePlacementSection.WEEKLY_EDIT, 7],
    ["mini-crossbody", HomepagePlacementSection.BEST_SELLER, 0],
    ["leather-oxford", HomepagePlacementSection.BEST_SELLER, 1],
    ["leather-watch", HomepagePlacementSection.BEST_SELLER, 2],
    ["logo-cap", HomepagePlacementSection.BEST_SELLER, 3],
    ["soft-hobo-bag", HomepagePlacementSection.BEST_SELLER, 4],
    ["satin-ballet-flat", HomepagePlacementSection.BEST_SELLER, 5],
    ["square-dial-watch", HomepagePlacementSection.BEST_SELLER, 6],
    ["sculpted-sunglasses", HomepagePlacementSection.BEST_SELLER, 7],
    ["leather-watch", HomepagePlacementSection.SIGNATURE, 0],
  ] as const;
  await prisma.productPlacement.deleteMany();
  for (const [slug, section, position] of placementSeeds) {
    const productId = productMap.get(slug)!.productId;
    await prisma.productPlacement.upsert({
      where: { productId_section: { productId, section } },
      update: { position, isActive: true },
      create: { productId, section, position, isActive: true },
    });
  }

  const homepageSections = [
    { key: "announcement", eyebrow: null, title: "FREE SHIPPING ON ORDERS OVER 20 MILLION TOMANS — RETURNS WITHIN 30 DAYS", description: null, ctaLabel: null, ctaUrl: null, position: -1, metadata: { titleFaEncoded: encodeURIComponent("ارسال رایگان برای خریدهای بالای ۲۰ میلیون تومان — بازگشت کالا تا ۳۰ روز") } },
    { key: "hero", eyebrow: "Best Collection", title: "MADAR STYLE", description: "Explore premium clothing and statement accessories curated for every season, every style, and every occasion.", ctaLabel: "Shop now", ctaUrl: "#weekly-edit", position: 0 },
    { key: "signature", eyebrow: "THE SIGNATURE", title: "Carry Confidence With Every Single Outfit Today", description: "A highly edited capsule built to mix, layer, and repeat all season.", ctaLabel: "Shop the collection", ctaUrl: "#best-sellers", position: 1 },
    { key: "membership", eyebrow: "MEMBERSHIP", title: "Join & Get 10% Off", description: "Sign up now and enjoy exclusive deals, just for members.", ctaLabel: "Become a Member", ctaUrl: "#join", position: 2 },
  ];
  for (const section of homepageSections) {
    await prisma.homepageSection.upsert({ where: { key: section.key }, update: section, create: section });
  }

  const adminSeeds = [
    ["afsharnia@gmail.com", "محمد امین", "افشارنیا", "1"],
    ["rajabi@gmail.com", "بهنام", "رجبی", "2"],
  ] as const;
  const administrators = [];
  for (const [email, firstName, lastName, password] of adminSeeds) {
    const passwordHash = await Bun.password.hash(password);
    administrators.push(await prisma.user.upsert({
      where: { email_role: { email, role: UserRole.ADMIN } },
      update: { firstName, lastName, role: UserRole.ADMIN, isActive: true, passwordHash },
      create: { email, firstName, lastName, role: UserRole.ADMIN, isActive: true, passwordHash },
    }));
  }
  const customers = [];
  for (const [email, firstName, lastName, password] of adminSeeds) {
    const passwordHash = await Bun.password.hash(password);
    customers.push(await prisma.user.upsert({
      where: { email_role: { email, role: UserRole.CUSTOMER } },
      update: { firstName, lastName, isActive: true, passwordHash },
      create: { email, firstName, lastName, role: UserRole.CUSTOMER, isActive: true, passwordHash },
    }));
  }

  const orderSeeds = [
    ["MD-2014", "signature-tote", 0, 2_000, 0],
    ["MD-2013", "structured-briefcase", 1, 1_500, 1],
    ["MD-2012", "ankle-boot", 0, 2_000, 2],
    ["MD-2011", "petite-gold-watch", 1, 2_500, 3],
    ["MD-2010", "silk-neck-scarf", 0, 82, 4],
    ["MD-2009", "classic-oxford-shirt", 1, 2_000, 5],
    ["MD-2008", "signature-tote", 0, 1_500, 6],
    ["MD-2007", "silk-neck-scarf", 0, 82, 8],
    ["MD-2006", "classic-oxford-shirt", 1, 3_000, 12],
    ["MD-2005", "signature-tote", 0, 2_500, 15],
    ["MD-2004", "structured-briefcase", 1, 4_000, 17],
    ["MD-2003", "ankle-boot", 0, 4_500, 22],
    ["MD-2002", "petite-gold-watch", 1, 3_000, 24],
    ["MD-2001", "silk-neck-scarf", 0, 82, 27],
    ["MD-1998", "structured-briefcase", 1, 6_800, 43],
    ["MD-1997", "signature-tote", 0, 5_200, 37],
    ["MD-1996", "petite-gold-watch", 1, 4_500, 57],
    ["MD-1995", "ankle-boot", 0, 7_500, 49],
    ["MD-1994", "classic-oxford-shirt", 1, 8_000, 72],
    ["MD-1993", "silk-neck-scarf", 0, 6_000, 64],
    ["MD-1992", "signature-tote", 1, 9_000, 86],
    ["MD-1991", "structured-briefcase", 0, 7_000, 78],
  ] as const;
  await prisma.order.deleteMany({ where: { number: { in: orderSeeds.map(([number]) => number) } } });
  for (const [number, slug, customerIndex, total, daysAgo] of orderSeeds) {
    const item = productMap.get(slug)!;
    const customer = customers[customerIndex];
    const placedAt = new Date(); placedAt.setDate(placedAt.getDate() - daysAgo);
    await prisma.order.create({
      data: {
        number,
        userId: customer.id,
        status: OrderStatus.DELIVERED,
        paymentStatus: PaymentStatus.PAID,
        email: customer.email,
        subtotal: total,
        grandTotal: total,
        placedAt,
        shippingAddress: { country: "Iran", city: "Tehran", postalCode: "0000000000", line1: "Sample address" },
        items: { create: { productId: item.productId, variantId: item.variantId, productName: productSeeds.find((product) => product.slug === slug)!.name, variantName: "Default", sku: productSeeds.find((product) => product.slug === slug)!.sku, quantity: 1, unitPrice: total, total } },
        payments: { create: { provider: "demo", providerRef: `PAY-${number}`, status: PaymentStatus.PAID, amount: total, paidAt: placedAt } },
      },
    });
  }

  const allOrders = await prisma.order.findMany({ orderBy: { placedAt: "desc" }, select: { id: true } });
  for (const [index, order] of allOrders.entries()) {
    const customer = customers[index % customers.length];
    await prisma.order.update({ where: { id: order.id }, data: { userId: customer.id, email: customer.email } });
  }

  await prisma.user.deleteMany({
    where: {
      role: UserRole.CUSTOMER,
      email: { in: ["olivia@madarstyle.local", "james@madarstyle.local", "sophia@madarstyle.local", "noah@madarstyle.local", "emma@madarstyle.local", "mohammad.amin@madarstyle.local", "behnam@madarstyle.local", "mohammad.amin.afsharnia@madarstyle.local", "behnam.rajabi@madarstyle.local", "afsharnia@madarstyle.local", "rajabi@madarstyle.local"] },
    },
  });
  await prisma.user.deleteMany({
    where: {
      role: UserRole.ADMIN,
      email: { notIn: adminSeeds.map(([email]) => email) },
    },
  });

  const now = new Date();
  const revenueByDay = new Map<number, number>();
  for (const [, , , total, daysAgo] of orderSeeds) revenueByDay.set(daysAgo, (revenueByDay.get(daysAgo) ?? 0) + total);
  for (let daysAgo = 89; daysAgo >= 0; daysAgo -= 1) {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - daysAgo));
    const orderCount = 24 + ((89 - daysAgo) * 7) % 29;
    const netRevenue = revenueByDay.get(daysAgo) ?? 0;
    const grossRevenue = Math.round((netRevenue / 0.92) * 100) / 100;
    await prisma.dailyMetric.upsert({
      where: { date },
      update: { grossRevenue, netRevenue, orderCount, visitorCount: orderCount * 31, customerCount: Math.round(orderCount * 0.68), conversionRate: 3.28 },
      create: { date, grossRevenue, netRevenue, orderCount, visitorCount: orderCount * 31, customerCount: Math.round(orderCount * 0.68), conversionRate: 3.28 },
    });
  }

  console.log(`Seed complete: ${categories.length} categories, ${productSeeds.length} products, ${customers.length} customer-administrators.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
