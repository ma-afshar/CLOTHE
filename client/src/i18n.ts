const fa: Record<string, string> = {
  Overview: "نمای کلی", Orders: "سفارش‌ها", Products: "محصولات", Categories: "دسته‌بندی‌ها", Customers: "مشتریان", Analytics: "تحلیل‌ها", Discounts: "تخفیف‌ها", Homepage: "صفحه اصلی", Settings: "تنظیمات", Profile: "پروفایل", "Account settings": "تنظیمات حساب", "Admin account settings": "تنظیمات حساب مدیریت", "Store settings": "تنظیمات",
  WORKSPACE: "فضای کاری", MANAGEMENT: "مدیریت", SECURITY: "امنیت", "Online Store": "فروشگاه آنلاین", Live: "زنده", "Store administrator": "مدیر فروشگاه", "Profile options": "گزینه‌های پروفایل", "Admin navigation": "ناوبری مدیریت", "Open navigation": "باز کردن منو", "Close navigation": "بستن منو", Notifications: "اعلان‌ها", "Change language": "تغییر زبان",
  "Need a quick view?": "مشاهده سریع می‌خواهید؟", "Open your storefront and check the latest changes.": "فروشگاه را باز کنید و آخرین تغییرات را ببینید", "View store": "مشاهده فروشگاه", "Return to store": "بازگشت به فروشگاه", "Return to Madar Style store": "بازگشت به فروشگاه مادر استایل",
  "MADAR STYLE ADMIN": "مدیریت مادر استایل", "Store administration": "مدیریت فروشگاه", "Sign in with an administrator account to continue.": "برای ادامه با حساب مدیر وارد شوید", Email: "ایمیل", "Signing in…": "در حال ورود…", "Loading secure admin…": "در حال بارگذاری پنل امن…",
  "Search orders, products, customers...": "جست‌وجوی سفارش، محصول یا مشتری...", "Export report": "خروجی گزارش", "Add product": "افزودن محصول", SALES: "فروش", REVENUE: "درآمد", "Sales performance": "عملکرد فروش", "Net sales": "فروش خالص", "MONTHLY GOAL": "هدف ماهانه", "Revenue target": "هدف درآمد", achieved: "محقق‌شده", Current: "فعلی", Target: "هدف", "LATEST ACTIVITY": "آخرین فعالیت", "Recent orders": "سفارش‌های اخیر", "View all orders": "مشاهده همه سفارش‌ها", "TOP PRODUCTS": "محصولات برتر", "View product analytics": "مشاهده تحلیل محصولات",
  Revenue: "درآمد", Conversion: "نرخ تبدیل", Active: "فعال", ANALYTICS: "", "Sales analytics": "تحلیل فروش", "Track revenue, orders, customers, and conversion performance.": "درآمد، سفارش‌ها، مشتریان و عملکرد نرخ تبدیل را بررسی کنید.", "last 30 days": "۳۰ روز گذشته", "7 days": "۷ روز", "30 days": "۳۰ روز", "90 days": "۹۰ روز", "this month": "این ماه", "of monthly goal": "از هدف ماهانه", INVENTORY: "موجودی", "Stock health": "وضعیت موجودی", "Live inventory": "لحظه‌ای", "Low stock": "رو به اتمام", "MADAR INSIGHT": "بینش مادر", "Live catalog connection is active": "اتصال زنده کاتالوگ فعال است", "Products, orders, inventory, and storefront placements are synchronized with PostgreSQL.": "محصولات، سفارش‌ها، موجودی و چیدمان فروشگاه با پایگاه داده همگام هستند", "Manage catalog": "مدیریت کاتالوگ",
  "Manage live store data connected to PostgreSQL.": "داده‌های فروشگاه را مدیریت کنید", "No orders found.": "سفارشی ثبت نشده است.", Search: "جست‌وجو", Cancel: "انصراف", "New product": "محصول جدید", "Product name": "نام محصول", SKU: "شناسه کالا", Stock: "موجودی", "Create product": "ساخت محصول", "New category": "دسته‌بندی جدید", "Category name": "نام دسته‌بندی", "Create category": "ساخت دسته‌بندی", "New discount": "تخفیف جدید", "Discount name": "نام تخفیف", CODE: "کد", Percentage: "درصد", "Create discount": "ساخت تخفیف",
  ARCHIVED: "بایگانی‌شده", "Image not found.": "تصویر پیدا نشد.", "The Persian product name is required.": "نام فارسی محصول الزامی است.", "The English product name must not contain Persian letters.": "نام انگلیسی محصول نباید حروف فارسی داشته باشد.", "The Persian description must be written in Persian letters.": "توضیحات فارسی باید با حروف فارسی نوشته شود.", "The product slug cannot be changed after creation.": "نامک محصول پس از ساخت قابل تغییر نیست.", "The Persian product name must be written in Persian letters.": "نام فارسی محصول باید با حروف فارسی نوشته شود.", "This value already exists.": "این مقدار از قبل وجود دارد.", "Product image is invalid or too large.": "تصویر محصول نامعتبر یا بیش از حد بزرگ است.", DRAFT: "پیش‌نویس", Activate: "فعال‌سازی", "A product with this slug already exists.": "محصولی با این نامک از قبل وجود دارد.", "SKU already exists.": "این شناسه کالا از قبل وجود دارد.", "One or more categories are invalid.": "یک یا چند دسته‌بندی نامعتبر است.", "Product not found.": "محصول پیدا نشد.", "Product created successfully.": "محصول با موفقیت ساخته شد.", "Request failed.": "درخواست ناموفق بود.", "Action failed.": "عملیات ناموفق بود.",
  PRODUCT: "محصول", BRAND: "برند", PRICE: "قیمت", STOCK: "موجودی", "PRICE / STOCK": "قیمت / موجودی", STATUS: "وضعیت", ACTIONS: "عملیات", Actions: "عملیات", ORDER: "کد سفارش", ORDERS: "سفارش‌ها", CUSTOMER: "مشتری", TOTAL: "مجموع", PAYMENT: "پرداخت", CATEGORY: "دسته‌بندی", SLUG: "نامک", EMAIL: "ایمیل", DISCOUNT: "تخفیف", VALUE: "مقدار", SECTION: "بخش", TITLE: "عنوان", CTA: "دکمه اقدام", Archive: "بایگانی", Automatic: "خودکار", ADMIN: "مدیر", ACTIVE: "فعال", ONLINE: "آنلاین", OFFLINE: "آفلاین", INACTIVE: "غیرفعال", PENDING: "در انتظار", CONFIRMED: "تأییدشده", PROCESSING: "در حال پردازش", SHIPPED: "ارسال‌شده", DELIVERED: "تحویل‌شده", CANCELLED: "لغوشده", REFUNDED: "بازپرداخت‌شده", PAID: "پرداخت‌شده", Paid: "پرداخت‌شده",
  "Admin access": "دسترسی مدیریت", "Admin API requests are protected by a server-side session and role verification.": "درخواست‌های مدیریت با نشست سمت سرور و بررسی نقش محافظت می‌شوند", Name: "نام", Role: "نقش", Status: "وضعیت", Delete: "حذف", "Delete customer": "حذف کاربر", "Customer deleted successfully.": "مشتری با موفقیت حذف شد.", "First name and last name are required.": "نام و نام خانوادگی الزامی است.", "Customer not found.": "کاربر پیدا نشد.",
  "Mohammad Amin": "محمد امین", Afsharnia: "افشارنیا",
  "STORE OVERVIEW": "نمای کلی فروشگاه", "Good afternoon": "سلام", "Here’s what’s happening with Madar Style today.": "وضعیت امروز مادر استایل را اینجا ببینید", "Store metrics": "آمار فروشگاه", "Total revenue": "درآمد کل", "active customers": "فعال", "Conversion rate": "نرخ تبدیل", "Revenue chart": "نمودار درآمد", completed: "", Achieved: "محقق‌شده", Remaining: "باقی‌مانده",
  "FREE SHIPPING OVER $200 — RETURNS WITHIN 30 DAYS": "ارسال رایگان برای خریدهای بالای ۲۰۰ دلار — بازگشت کالا تا ۳۰ روز",
  Home: "خانه", Shop: "فروشگاه", "Weekly Edit": "منتخب هفته", Signature: "کالکشن ویژه", "Best Sellers": "پرفروش‌ها", hero: "بنر اصلی", signature: "کالکشن ویژه", membership: "عضویت",
  Men: "مردانه", Women: "زنانه", Children: "کودک", Clothing: "لباس", Bags: "کیف", Shoes: "کفش", Watches: "ساعت", Accessories: "اکسسوری",
  All: "همه", Items: "محصول", "SHOP BY CATEGORY": "خرید بر اساس دسته‌بندی", "POPULAR RIGHT NOW": "محبوب‌های این روزها",
  CATEGORIES: "دسته‌بندی‌ها", PRODUCTS: "محصولات", "No results for": "نتیجه‌ای پیدا نشد برای",
  "Try a product name or browse a category instead.": "نام محصول دیگری را جست‌وجو کنید یا دسته‌بندی‌ها را ببینید.",
  "Try another product or category.": "نام محصول یا دسته‌بندی دیگری را امتحان کنید.",
  "Your profile": "پروفایل شما", "Search suggestions": "پیشنهادهای جست‌وجو", "Mobile navigation": "ناوبری موبایل", "Product pages": "صفحه‌بندی محصولات", "Previous page": "صفحه قبل", "Next page": "صفحه بعد", "Hero backgrounds": "تصاویر پس‌زمینه بنر", "Product images": "تصاویر محصول", "Product filters": "فیلترهای محصول", "Product types": "انواع محصول", "Clothing categories": "دسته‌بندی‌های پوشاک", "Choose audience": "انتخاب گروه مخاطب", "Choose product type": "انتخاب نوع محصول", "Madar Style home": "صفحه اصلی مادر استایل", "Madar Style community members": "اعضای جامعه مادر استایل", "Madar Style": "مادر استایل",
  "This week's edit": "منتخب این هفته", "View all": "مشاهده همه", "THE SIGNATURE": "کالکشن ویژه",
  "Carry Confidence With Every Single Outfit Today": "استایلی که اعتمادبه‌نفس شما را روایت می‌کند",
  "A highly edited capsule built to mix, layer, and repeat all season.": "مجموعه‌ای گزیده برای ترکیب، لایه‌پوشی و استفاده در تمام فصل.",
  "Shop the collection": "مشاهده کالکشن", "BEST SELLERS": "پرفروش‌ها", "Best sellers": "محصولات پرفروش",
  "Best Collection": "بهترین کالکشن", "Shop now": "خرید کنید",
  "Explore premium clothing and statement accessories curated for every season, every style, and every occasion.": "پوشاک ممتاز و اکسسوری‌های خاص، انتخاب‌شده برای هر فصل، هر استایل و هر مناسبت.",
  "Join & Get 10% Off": "عضو شوید و ۱۰٪ تخفیف بگیرید", "Sign up now and enjoy exclusive deals, just for members.": "همین حالا عضو شوید و از پیشنهادهای اختصاصی اعضا لذت ببرید.",
  "Become a Member": "عضو شوید", Membership: "عضویت", "Shipping & Returns": "ارسال و بازگشت", Privacy: "حریم خصوصی", Contact: "تماس با ما", "Back to top": "بازگشت به بالا",
  "Your wishlist": "علاقه‌مندی‌های شما", "Your bag": "سبد خرید شما", "Your wishlist is empty.": "فهرست علاقه‌مندی‌های شما خالی است.", "Your bag is empty.": "سبد خرید شما خالی است.",
  "Your wishlist is empty": "فهرست علاقه‌مندی‌های شما خالی است", "Your bag is empty": "سبد خرید شما خالی است", Wishlist: "علاقه‌مندی‌ها", Bag: "سبد خرید", "Shopping bag": "سبد خرید", "YOUR ACCOUNT": "حساب شما", "Saved pieces": "علاقه‌مندی‌ها", item: "محصول", items: "محصول", "Account shortcuts": "میان‌برهای حساب",
  Remove: "حذف", "Remove from bag": "حذف از سبد خرید", Subtotal: "جمع جزء", Checkout: "ادامه خرید", "Proceed to checkout": "ادامه فرایند خرید", "Continue shopping": "ادامه خرید", "Continue shopping →": "ادامه خرید ←", "Add to bag": "افزودن به سبد", "Sign out": "خروج", Login: "ورود", "Sign in": "ورود", "Welcome back": "خوش آمدید", "WELCOME BACK": "خوش آمدید",
  "Shipping and taxes calculated at checkout.": "هزینه ارسال و مالیات هنگام پرداخت محاسبه می‌شود.", "Discover something made for your style.": "چیزی متناسب با استایل خودتان پیدا کنید.", "Explore the collection": "مشاهده کالکشن",
  "Premium selection": "انتخاب ممتاز", Category: "دسته‌بندی", For: "مناسب برای", "Available sizes": "سایزهای موجود", Colors: "رنگ‌ها", Availability: "وضعیت موجودی", Collection: "کالکشن", "One size": "تک‌سایز", Standard: "استاندارد", "In stock": "موجود", "Out of stock": "ناموجود", "Add to wishlist": "افزودن به علاقه‌مندی‌ها", "Remove from wishlist": "حذف از علاقه‌مندی‌ها",
  "Sign in to access your wishlist, orders, and member benefits.": "برای دسترسی به علاقه‌مندی‌ها، سفارش‌ها و مزایای عضویت وارد شوید.",
  "Sign in to your account": "ورود به حساب کاربری", "Access your wishlist, orders, and personal selections.": "به علاقه‌مندی‌ها، سفارش‌ها و انتخاب‌های شخصی خود دسترسی داشته باشید.",
  "Email address": "آدرس ایمیل", Password: "رمز عبور", "Change password": "تغییر رمز عبور", "Current password": "رمز عبور فعلی", "New password": "رمز عبور جدید", "Confirm new password": "تکرار رمز عبور جدید", "Save password": "ذخیره رمز عبور", "Password updated successfully.": "رمز عبور با موفقیت تغییر کرد.", "Password update failed.": "تغییر رمز عبور ناموفق بود.", "Current password is incorrect.": "رمز عبور فعلی نادرست است.", "New password must be different from the current password.": "رمز عبور جدید باید با رمز فعلی متفاوت باشد.", Show: "نمایش", Hide: "پنهان", "Remember me": "من را به خاطر بسپار", "Forgot password?": "رمز عبور را فراموش کرده‌اید؟", "Enter your password": "رمز عبور خود را وارد کنید", "Login failed.": "ورود ناموفق بود.",
  "New to MADAR?": "هنوز عضو مادر نیستید؟", "Create an account": "ساخت حساب کاربری", "Signed in successfully.": "با موفقیت وارد شدید.",
  "THE MADAR MEMBERSHIP": "عضویت در مادر", "Your wardrobe,": "کمد لباس شما،", "beautifully personal.": "کاملاً مطابق سلیقه‌ی شما",
  "Save your selections, move through checkout with ease, and keep every order close at hand.": "انتخاب‌های خود را ذخیره کنید، به آسانی خرید کنید و همیشه به سفارش‌هایتان دسترسی داشته باشید.",
  "“Style is a way to say who you are without having to speak.”": "«استایل، راهی‌ست برای گفتنِ اینکه چه کسی هستید؛ بدون آنکه سخنی بگویید.»",
  "Back to shop": "بازگشت به فروشگاه", "JOIN THE HOUSE": "به خانواده مادر بپیوندید", "Create your account": "حساب کاربری خود را بسازید", "Sign in to MADAR": "ورود به مادر",
  "A more personal way to discover and shop.": "راهی شخصی‌تر برای انتخاب و خرید", "Continue to your saved pieces and orders.": "به محصولات ذخیره‌شده و سفارش‌هایتان دسترسی پیدا کنید.",
  "First name": "نام", "Last name": "نام خانوادگی", Phone: "شماره تماس", Optional: "اختیاری", "Confirm password": "تکرار رمز عبور", "Keep me signed in": "من را به خاطر بسپار",
  "At least 8 characters": "حداقل ۸ نویسه", "Your password": "رمز عبور شما", "Please wait…": "لطفاً صبر کنید…", "Create account": "ایجاد حساب کاربری", "Already a member?": "قبلاً عضو شده‌اید؟",
  "Passwords do not match.": "رمزهای عبور یکسان نیستند.", "Something went wrong.": "مشکلی پیش آمد. لطفاً دوباره تلاش کنید.", "We couldn't complete that request.": "انجام درخواست ممکن نشد.",
  "SECURE CHECKOUT": "پرداخت امن", "DELIVERY DETAILS": "اطلاعات ارسال", "Where should we send it?": "سفارش را به کجا ارسال کنیم؟", "Phone number": "شماره تماس", Address: "نشانی",
  "Apartment, suite, etc.": "پلاک، واحد و جزئیات نشانی", City: "شهر", "State / Province": "استان", "Postal code": "کد پستی", Country: "کشور", Iran: "ایران", "Order note": "یادداشت سفارش",
  "YOUR ORDER": "سفارش شما", "Order summary": "خلاصه سفارش", Shipping: "هزینه ارسال", Total: "مبلغ نهایی", Complimentary: "رایگان", "Place order": "ثبت سفارش", "Placing order…": "در حال ثبت سفارش…",
  "Your order is securely linked to your MADAR account.": "این سفارش به‌صورت امن در حساب کاربری شما ثبت می‌شود.", "ORDER CONFIRMED": "سفارش تأیید شد", "Thank you for your order.": "از خرید شما سپاسگزاریم.",
  "We’ve received your order and will keep you updated as it moves through our atelier.": "سفارش شما دریافت شد و وضعیت آماده‌سازی و ارسال آن را به شما اطلاع می‌دهیم.",
  "An item in your bag is no longer available.": "یکی از محصولات سبد خرید دیگر موجود نیست.", "Order could not be placed.": "ثبت سفارش ممکن نشد.", "Please sign in before placing an order.": "برای ثبت سفارش ابتدا وارد حساب کاربری شوید.",
  "An account with this email already exists.": "حسابی با این ایمیل از قبل وجود دارد.", "Invalid email or password.": "ایمیل یا رمز عبور نادرست است.",
  "MADAR COLLECTION": "کالکشن مادر", "curated pieces selected for you": "محصول منتخب برای شما", REFINE: "انتخاب دقیق‌تر", Filters: "فیلترها", Reset: "بازنشانی",
  Price: "قیمت", "Up to": "تا", Brand: "برند", "All Brands": "همه برندها", Color: "رنگ", Size: "سایز", "Shoe Size (EU)": "سایز کفش (اروپا)", results: "نتیجه", "All colors": "همه رنگ‌ها", "All sizes": "همه سایزها",
  "Clothing Type": "نوع لباس", "All Clothing Types": "همه انواع لباس", Shirts: "پیراهن", Trousers: "شلوار", Jackets: "کاپشن", Knitwear: "بافتنی", Dresses: "پیراهن زنانه", Hoodies: "هودی", Overalls: "سرهمی", "T-Shirts": "تیشرت", Other: "سایر",
  Black: "مشکی", White: "سفید", Gray: "خاکستری", Brown: "قهوه‌ای", Cream: "کرم", Beige: "بژ", Blue: "آبی", Navy: "سرمه‌ای", Green: "سبز", Red: "قرمز", Burgundy: "زرشکی", Pink: "صورتی", "No products match the selected filters": "محصولی با فیلترهای انتخاب‌شده پیدا نشد", "Clear filters": "پاک کردن فیلترها",
  "US Dollar": "دلار آمریکا", "Iranian Toman": "تومان ایران",
  "Search products, categories\u2009...": "جست‌وجوی محصول یا دسته‌بندی\u2009...", "Search products": "جست‌وجوی محصولات", "Clear search": "پاک کردن جست‌وجو", "Choose language": "انتخاب زبان", "Choose currency": "انتخاب واحد پول", "Store preferences": "تنظیمات فروشگاه", "Product categories": "دسته‌بندی محصولات", "Open menu": "باز کردن منو", "Close menu": "بستن منو", Close: "بستن", "Close login": "بستن پنجره ورود", "Best collection": "بهترین کالکشن", "Shop by category": "خرید بر اساس دسته‌بندی", "Footer links": "پیوندهای پایین صفحه", "Maximum price": "حداکثر قیمت",
  "Premium signature tote from the Madar Style collection.": "کیف توت ممتاز از کالکشن مادر استایل",
};

const productFa: Record<string, string> = {
  "Classic Oxford Shirt":"پیراهن آکسفورد کلاسیک", "Tailored Chino Trouser":"شلوار کتان خوش‌دوخت", "Lightweight Bomber Jacket":"کاپشن بامبر سبک", "Soft Knit Cardigan":"کاردیگان بافت نرم", "Relaxed Linen Dress":"پیراهن لینن آزاد", "Wide Leg Trousers":"شلوار دم‌پاگشاد", "Kids Cotton Hoodie":"هودی نخی کودک", "Junior Denim Overalls":"سرهمی جین کودک", "Playday T-Shirt":"تیشرت بازی کودک",
  "Signature Tote":"کیف توت ویژه", "Structured Briefcase":"کیف اداری ساختارمند", "Mini Crossbody":"کیف دوشی کوچک", "Canvas Backpack":"کوله‌پشتی برزنتی", "Leather Shoulder Bag":"کیف دوشی چرمی", "Travel Weekender":"ساک سفر", "Kids Mini Satchel":"کیف دستی کودک", "Soft Hobo Bag":"کیف هوبوی نرم", "Utility Sling Bag":"کیف اسلینگ کاربردی", "Junior School Bag":"کیف مدرسه کودک",
  "Ankle Boot":"نیم‌بوت", "Leather Oxford":"کفش آکسفورد چرمی", "Classic Court Shoe":"کفش کلاسیک", "Junior Runner":"کتانی کودک", "Suede Loafer":"کفش لوفر جیر", "Minimal Sneaker":"کتانی مینیمال", "Kids Chelsea Boot":"بوت چلسی کودک", "City Derby":"کفش دربی شهری", "Satin Ballet Flat":"کفش تخت ساتن", "Playground Trainer":"کتانی بازی کودک",
  "Leather Watch":"ساعت چرمی", "Petite Gold Watch":"ساعت طلایی ظریف", "Chronograph Steel":"کرنوگراف استیل", "Junior Color Watch":"ساعت رنگی کودک", "Square Dial Watch":"ساعت صفحه مربعی", "Minimal Black Watch":"ساعت مشکی مینیمال", "Kids Digital Watch":"ساعت دیجیتال کودک", "Pearl Strap Watch":"ساعت بند مرواریدی", "Heritage Automatic":"ساعت اتوماتیک هریتیج", "Junior Classic Watch":"ساعت کلاسیک کودک",
  "Logo Cap":"کلاه لوگودار", "Silk Neck Scarf":"روسری ابریشمی", "Leather Belt":"کمربند چرمی", "Junior Beanie":"کلاه بافت کودک", "Pearl Drop Earrings":"گوشواره مرواریدی", "Wool Pocket Scarf":"شال پشمی", "Kids Hair Set":"ست موی کودک", "Sculpted Sunglasses":"عینک آفتابی فرم‌دار", "Classic Card Holder":"جاکارتی کلاسیک", "Junior Sunglasses":"عینک آفتابی کودک",
};

export function registerProductNameFa(name?: string | null, nameFa?: string | null) {
  const english = name?.trim();
  const persian = nameFa?.trim();
  if (english && persian && /[؀-ۿ]/.test(persian)) productFa[english] = persian;
}

export function registerTextFa(english?: string | null, persian?: string | null) {
  const source = english?.trim();
  const target = persian?.trim();
  if (source && target && /[؀-ۿ]/.test(target)) productFa[source] = target;
}

export function productSearchSource(value: string) {
  const search = value.trim();
  if (!search) return search;
  const exactMatch = Object.entries(productFa).find(([, translated]) => translated === search);
  if (exactMatch) return exactMatch[0];
  const partialMatches = Object.entries(productFa).filter(([, translated]) => translated.includes(search));
  return partialMatches.length === 1 ? partialMatches[0][0] : search;
}

export function productSearchAliases(value: string) {
  const search = value.trim();
  if (!search) return [];
  return Object.entries(productFa)
    .filter(([, translated]) => translated.includes(search))
    .map(([source]) => source);
}

export function translateFa(value: string) {
  const leading = value.match(/^\s*/)?.[0] ?? "";
  const trailing = value.match(/\s*$/)?.[0] ?? "";
  const text = value.trim();
  if (!text) return value;
  let translated = fa[text] ?? productFa[text];
  if (translated === undefined) {
    translated = text
      .replace(/^(\d+) Items$/, "$1 محصول")
      .replace(/^(\d+) items?$/, "$1 محصول")
      .replace(/^(\d+) total$/, "$1 سفارش")
      .replace(/^(\d+) results$/, "$1 نتیجه")
      .replace(/^(\d+) curated pieces selected for you$/, "$1 محصول منتخب برای شما")
      .replace(/^FREE SHIPPING OVER (.+) — RETURNS WITHIN 30 DAYS$/, "ارسال رایگان برای خریدهای بالای $1 — بازگشت کالا تا ۳۰ روز")
      .replace(/^No results for “(.+)”$/, "نتیجه‌ای برای «$1» پیدا نشد")
      .replace(/^Shopping bag, (\d+) items$/, "سبد خرید، $1 محصول")
      .replace(/^Wishlist, (\d+) items$/, "علاقه‌مندی‌ها، $1 محصول")
      .replace(/^Search (products|customers)…$/, (_, resource) => `جست‌وجوی ${resource === "products" ? "محصولات" : "مشتریان"}…`)
      .replace(/^Loading (.+)…$/, (_, resource) => `در حال بارگذاری ${fa[resource[0]?.toUpperCase() + resource.slice(1)] ?? resource}…`)
      .replace(/^No (.+) found\.$/, (_, resource) => `${fa[resource[0]?.toUpperCase() + resource.slice(1)] ?? resource} پیدا نشد`)
      .replace(/^(\d+) units$/, "$1 عدد")
      .replace(/^(\d+) sold$/, "$1 فروش")
      .replace(/^Signed in as (.+)$/, "واردشده با حساب $1")
      .replace(/^You’ve reached (.+) of your (.+) goal\.$/, "از هدف $2، تاکنون به $1 رسیده‌اید")
      .replace(/^(Add to|Remove from) wishlist$/, (_, action) => action === "Add to" ? "افزودن به علاقه‌مندی‌ها" : "حذف از علاقه‌مندی‌ها")
      .replace(/^Premium (.+) from the Madar Style collection\.$/, (_, name) => `${productFa[name.replace(/\b\w/g, (c: string) => c.toUpperCase())] ?? name} ممتاز از کالکشن مادر استایل`)
      .replace(/^Shop (Men|Women|Children|Clothing|Bags|Shoes|Watches|Accessories)$/, (_, category) => `خرید ${fa[category]}`);
  }
  return leading + translated + trailing;
}

const textOriginals = new Map<Text, string>();
const attributeOriginals = new Map<Element, Map<string, string>>();
const attributes = ["placeholder", "aria-label", "alt", "title"];

function translateNode(root: Node) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode() as Text | null;
  while (node) {
    const parent = node.parentElement;
    if (parent && !parent.closest("[data-no-translate]") && !["SCRIPT", "STYLE"].includes(parent.tagName)) {
      const expected = textOriginals.has(node) ? translateFa(textOriginals.get(node)!) : null;
      if (expected === null || node.data !== expected) textOriginals.set(node, expected !== null && node.data === expected ? textOriginals.get(node)! : node.data);
      const next = translateFa(textOriginals.get(node)!);
      if (node.data !== next) node.data = next;
    }
    node = walker.nextNode() as Text | null;
  }
  const elements = root instanceof Element ? [root, ...root.querySelectorAll("*")] : [...document.querySelectorAll("*")];
  for (const element of elements) for (const attribute of attributes) {
    if (element.closest("[data-no-translate]")) continue;
    const value = element.getAttribute(attribute);
    if (!value) continue;
    let originals = attributeOriginals.get(element);
    if (!originals) { originals = new Map(); attributeOriginals.set(element, originals); }
    const expected = originals.has(attribute) ? translateFa(originals.get(attribute)!) : null;
    if (!originals.has(attribute) || value !== expected) originals.set(attribute, value);
    const next = translateFa(originals.get(attribute)!);
    if (value !== next) element.setAttribute(attribute, next);
  }
}

export function translateEn(value: string) {
  const text = value.trim();
  if (!text) return value;
  return Object.entries(fa).find(([, persian]) => persian === text)?.[0] ?? value;
}

export function applySiteLanguage(language: string) {
  const isFa = language === "fa";
  document.documentElement.lang = isFa ? "fa" : language;
  document.documentElement.dir = isFa ? "rtl" : "ltr";
  document.body.classList.toggle("fa-site", isFa);
  if (!isFa) {
    // Only restore nodes that still show our own translation. If React already rewrote the node (e.g. a
    // language-aware component re-rendered in English), the saved "original" is stale and must not overwrite it.
    textOriginals.forEach((value, node) => { if (node.isConnected && node.data === translateFa(value)) node.data = value; });
    attributeOriginals.forEach((values, element) => { if (element.isConnected) values.forEach((value, key) => { if (element.getAttribute(key) === translateFa(value)) element.setAttribute(key, value); }); });
    return () => {};
  }
  translateNode(document.body);
  const observer = new MutationObserver((records) => records.forEach((record) => {
    if (record.type === "childList") record.addedNodes.forEach(translateNode);
    else if (record.type === "characterData") translateNode(record.target.parentNode ?? record.target);
    else if (record.target instanceof Element) translateNode(record.target);
  }));
  observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: attributes });
  return () => observer.disconnect();
}
