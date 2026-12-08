import { Fragment, useEffect, useRef, useState } from "react";
import { applySiteLanguage, registerProductNameFa, registerTextFa, translateEn, translateFa } from "./i18n";
import OrderCode from "./OrderCode";

const API_URL = (import.meta.env.VITE_API_URL ?? "/api").replace(/\/$/, "");

const ChevronDown = () => (
  <svg aria-hidden="true" viewBox="0 0 10 6" className="chevron">
    <path d="M1 1l4 4 4-4" />
  </svg>
);

const EnglishFlag = () => (
  <svg aria-hidden="true" viewBox="0 0 30 18" className="language-flag">
    <rect width="30" height="18" rx="1.5" fill="#21468b" />
    <path d="M0 0 30 18M30 0 0 18" stroke="#fff" strokeWidth="5" />
    <path d="M0 0 30 18M30 0 0 18" stroke="#cf142b" strokeWidth="2" />
    <path d="M15 0v18M0 9h30" stroke="#fff" strokeWidth="6" />
    <path d="M15 0v18M0 9h30" stroke="#cf142b" strokeWidth="3.2" />
  </svg>
);

const languageOptions = [
  { code: "en", label: "English" },
  { code: "fa", label: "فارسی" },
];
const currencyOptions = [
  { code: "USD", label: "US Dollar", rate: 1 },
  { code: "IRT", label: "Iranian Toman", rate: 100000 },
];

const LanguageFlag = ({ code }: { code: string }) => code === "en"
  ? <EnglishFlag />
  : <span className={`language-css-flag language-css-flag-${code}`} aria-hidden="true" />;

const SearchIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24">
    <circle cx="10.8" cy="10.8" r="6.3" />
    <path d="m15.5 15.5 4.2 4.2" />
  </svg>
);

const EyeIcon = ({ hidden }: { hidden: boolean }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24">
    <path d="M2.7 12s3.3-5.5 9.3-5.5 9.3 5.5 9.3 5.5-3.3 5.5-9.3 5.5S2.7 12 2.7 12Z" />
    <circle cx="12" cy="12" r="2.5" />
    {hidden && <path d="m4 4 16 16" />}
  </svg>
);

const CategoryTabIcon = ({ name }: { name: string }) => {
  const paths: Record<string, React.ReactNode> = {
    Men: <><path d="m8.3 4-4.8 3.2 2.3 3.7L8 9.7V20h8V9.7l2.2 1.2 2.3-3.7L15.7 4 12 7.2 8.3 4Z" /><path d="m8.3 4 1.4 5.1L12 7.2l2.3 1.9L15.7 4M12 7.2V20M9.4 13.2h2.6" /></>,
    Women: <><path d="M9.2 4.2c.8 1.2 1.7 1.8 2.8 1.8s2-.6 2.8-1.8l2.7 2.1-2.1 4.2L18.5 20h-13l3.1-9.5-2.1-4.2 2.7-2.1Z" /><path d="M8.6 10.5h6.8M9.4 15.5h5.2" /></>,
    Children: <><path d="M8 4.2h2v3.1h4V4.2h2l1.4 5.2-2.2 1.2.8 9.2h-3.1l-.9-4.1-.9 4.1H8l.8-9.2-2.2-1.2L8 4.2Z" /><path d="M10 7.3v3.3h4V7.3M9.2 12.8h5.6" /><circle cx="10" cy="9" r=".55" /><circle cx="14" cy="9" r=".55" /></>,
    All: <><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></>,
    Clothing: <><path d="M12 8.7V7.5a2.5 2.5 0 1 0-2.5-2.5" /><path d="m12 8.7-8.8 7.1c-.9.8-.4 2.2.8 2.2h16c1.2 0 1.7-1.5.8-2.2L12 8.7Z" /><path d="M6.4 15.2h11.2" /></>,
    Bags: <><path d="M4.5 9.2h15l-1.2 10.3H5.7L4.5 9.2Z" /><path d="M8.5 9.2V7.5a3.5 3.5 0 0 1 7 0v1.7M8 13h8" /><circle cx="8" cy="12.8" r=".7" /><circle cx="16" cy="12.8" r=".7" /></>,
    Shoes: <><path d="M3 14.4c2.7.2 4.8-.5 6.2-2.2.9-1.1 1.3-2.4 1.5-3.8l3.8 4.1c1.5 1.6 3.5 2.3 6.5 2.8v3.9H3v-4.8Z" /><path d="M4.2 16.6h16.6M10.1 11.1l2.2 1.6m-.7-3 2.3 1.8m1.1 1.2-2.1 1.9" /></>,
    Watches: <><path d="M9.3 6.4 10.2 2h3.6l.9 4.4M9.3 17.6l.9 4.4h3.6l.9-4.4" /><rect x="6.5" y="6" width="11" height="12" rx="3.4" /><circle cx="12" cy="12" r="3.5" /><path d="M12 9.7V12l1.8 1.1" /></>,
    Accessories: <><path d="M3.3 10.2h2.2m13 0h2.2M9.9 10.4c-.5-.6-1.5-1-2.8-1-2.2 0-3.5 1.2-3.5 3.2S5 16 7.1 16c2 0 3.1-1.1 3.4-3.3m3 0c.3 2.2 1.4 3.3 3.4 3.3 2.1 0 3.5-1.4 3.5-3.4s-1.3-3.2-3.5-3.2c-1.3 0-2.3.4-2.8 1M10.5 12.2c.8-.5 2.2-.5 3 0" /></>,
  };
  return <svg className="category-tab-icon" viewBox="0 0 24 24" aria-hidden="true">{paths[name] ?? paths.All}</svg>;
};

const HeartIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24">
    <path d="M20.8 4.9c-2-2-5.3-2-7.3 0L12 6.4l-1.5-1.5c-2-2-5.3-2-7.3 0s-2 5.3 0 7.3L12 21l8.8-8.8c2-2 2-5.3 0-7.3Z" />
  </svg>
);

const BagIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24">
    <path d="M4.5 8.5h15l-.7 11H5.2l-.7-11Z" />
    <path d="M8.5 9V6.5a3.5 3.5 0 0 1 7 0V9" />
  </svg>
);

const TrashIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24">
    <path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5" />
  </svg>
);

const UserIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24">
    <circle cx="12" cy="7.4" r="3.4" />
    <path d="M5.5 20c.6-4 3-6 6.5-6s5.9 2 6.5 6" />
  </svg>
);

const AdminUserIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24">
    <circle cx="12" cy="8" r="3.5" />
    <path d="M5 21c.5-4.7 2.8-7 7-7s6.5 2.3 7 7" />
  </svg>
);

const MenuIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24">
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);

const MadarLogo = ({ shining = false }: { shining?: boolean }) => (
  <span className={`brand-mark ${shining ? "brand-mark-shining" : ""}`} aria-hidden="true">
    <svg viewBox="0 0 64 72">
      <path className="logo-gown" d="M27 6c1.5 4 3 6 5 6s3.5-2 5-6c2 4 5 6 10 8l-7 10c-1 4-1 7 1 11l13 30c-13-3-31-3-44 0l13-30c2-4 2-7 1-11l-7-10c5-2 8-4 10-8Z" />
      <path className="logo-neckline" d="m17 14 7 10c3 3 13 3 16 0l7-10M24 28h16" />
      <path className="logo-detail" d="M27 31 19 60M37 31l8 29M14 64c11-3 25-3 36 0" />
      {shining && (
        <>
          <path className="logo-shine-line logo-shine-gown" d="M27 6c1.5 4 3 6 5 6s3.5-2 5-6c2 4 5 6 10 8l-7 10c-1 4-1 7 1 11l13 30c-13-3-31-3-44 0l13-30c2-4 2-7 1-11l-7-10c5-2 8-4 10-8Z" />
          <path className="logo-shine-line logo-shine-detail" d="m17 14 7 10c3 3 13 3 16 0l7-10M24 28h16M27 31 19 60M37 31l8 29M14 64c11-3 25-3 36 0" />
        </>
      )}
    </svg>
    <span>MADAR</span>
    <small>STYLE</small>
  </span>
);

const categories = [
  { name: "Men", count: "120+ Items" },
  { name: "Women", count: "160+ Items" },
  { name: "Children", count: "90+ Items" },
  { name: "Clothing", count: "180+ Items" },
  { name: "Bags", count: "220+ Items" },
  { name: "Shoes", count: "140+ Items" },
  { name: "Watches", count: "210+ Items" },
  { name: "Accessories", count: "320+ Items" },
];
const clothingCategories = categories.filter((category) => ["Men", "Women", "Children"].includes(category.name));
const otherCategories = categories.filter((category) => !["Men", "Women", "Children"].includes(category.name));
const productTypeFromLocation = () => {
  const type = new URLSearchParams(window.location.search).get("type");
  const pathType = window.location.pathname.match(/^\/shop\/([^/]+)\/?$/)?.[1];
  return otherCategories.find((category) => category.name.toLowerCase() === (type ?? pathType))?.name ?? "All";
};


const heroBackgrounds = [
  "linear-gradient(125deg, #17120f 0%, #694832 52%, #c8a476 100%)",
  "linear-gradient(125deg, #1a1713 0%, #5e5544 50%, #c1ad86 100%)",
  "linear-gradient(125deg, #211612 0%, #865338 53%, #d2aa73 100%)",
  "linear-gradient(125deg, #181513 0%, #594238 50%, #ad8b70 100%)",
  "linear-gradient(125deg, #16130f 0%, #716044 52%, #d0bb8f 100%)",
  "linear-gradient(125deg, #1c1311 0%, #74443a 52%, #c98c78 100%)",
  "linear-gradient(125deg, #151512 0%, #555447 52%, #bcb49c 100%)",
];

type StoreProduct = { id: string; name: string; detail: string; price: string; image?: string | null; className?: string; slug?: string; brand?: string; categories?: string[]; variants?: Array<{ id: string; color: string | null; size: string | null; price: number; compareAtPrice: number | null; stock: number }> };
type ApiProduct = { id: string; slug: string; name: string; nameFa?: string | null; description: string | null; descriptionFa?: string | null; brand: string; image?: string | null; categories: string[]; variants: Array<{ id: string; color: string | null; size: string | null; price: number; compareAtPrice: number | null; stock: number }> };
type ApiPlacement = { section: string; position: number; product: ApiProduct };
type CartItem = StoreProduct & { quantity: number };
type ShopPanel = "wishlist" | "cart" | null;
type ProfileOrder = { id: string; number: string; status: string; grandTotal: number; currency: string; placedAt: string; itemCount: number };

const menuItems = [
  { label: "Home", href: "#home" },
  { label: "Shop", href: "#shop-categories" },
  { label: "Weekly Edit", href: "#weekly-edit" },
  { label: "Signature", href: "#signature-collection" },
  { label: "Best Sellers", href: "#best-sellers" },
];
const sectionMenuMap = [
  { id: "home", label: "Home" },
  { id: "shop-categories", label: "Shop" },
  { id: "weekly-edit", label: "Weekly Edit" },
  { id: "signature-collection", label: "Signature" },
  { id: "best-sellers", label: "Best Sellers" },
];

const productPrice = (price: string) => Number(price.replace(/[^0-9.]/g, ""));
const clothingTypeForProduct = (product: StoreProduct) => {
  const name = product.name.toLowerCase();
  if (name.includes("t-shirt")) return "T-Shirts";
  if (name.includes("shirt")) return "Shirts";
  if (name.includes("trouser")) return "Trousers";
  if (name.includes("jacket")) return "Jackets";
  if (name.includes("cardigan") || name.includes("sweater") || name.includes("knit")) return "Knitwear";
  if (name.includes("dress")) return "Dresses";
  if (name.includes("hoodie")) return "Hoodies";
  if (name.includes("overall")) return "Overalls";
  return "Other";
};
const categoryFromPath = () => {
  const slug = window.location.pathname.match(/^\/shop\/([^/]+)\/?$/)?.[1];
  if (otherCategories.some((category) => category.name.toLowerCase() === slug)) return "Men";
  return clothingCategories.find((category) => category.name.toLowerCase() === slug)?.name ?? null;
};

const normalizeSearchText = (value: string) => value
  .trim()
  .toLocaleLowerCase("fa")
  .replace(/[يى]/g, "ی")
  .replace(/ك/g, "ک")
  .replace(/[\u064B-\u065F\u0670\u200C\u200D]/g, "")
  .replace(/\s+/g, " ");

export default function App() {
  const [activeHeroBackground, setActiveHeroBackground] = useState(0);
  const [selectedLanguage, setSelectedLanguage] = useState(() => localStorage.getItem("madar-language") === "fa" ? "fa" : "en");
  const [languageOpen, setLanguageOpen] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState(() => localStorage.getItem("madar-currency") === "IRT" ? "IRT" : "USD");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [categoriesVisible, setCategoriesVisible] = useState(false);
  const [weeklyEditVisible, setWeeklyEditVisible] = useState(false);
  const [signatureVisible, setSignatureVisible] = useState(false);
  const [bestSellersVisible, setBestSellersVisible] = useState(false);
  const [memberVisible, setMemberVisible] = useState(false);
  const [visibleEditCards, setVisibleEditCards] = useState<Set<number>>(() => new Set());
  const [visibleBestSellerCards, setVisibleBestSellerCards] = useState<Set<number>>(() => new Set());
  const [shopPanel, setShopPanel] = useState<ShopPanel>(null);
  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(null);
  const [productDetailSlide, setProductDetailSlide] = useState(0);
  const [loginOpen, setLoginOpen] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [loginMessage, setLoginMessage] = useState("");
  const [storeUser, setStoreUser] = useState<{ firstName: string; lastName: string; email: string } | null>(() => { try { return JSON.parse(localStorage.getItem("madar-store-user") ?? "null"); } catch { return null; } });
  const [profileOrders, setProfileOrders] = useState<ProfileOrder[]>([]);
  const [profileOrdersLoading, setProfileOrdersLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState("Home");
  const [activeCategory, setActiveCategory] = useState<string | null>(() => categoryFromPath());
  const [selectedProductType, setSelectedProductType] = useState(() => productTypeFromLocation());
  const [priceLimit, setPriceLimit] = useState(400);
  const [selectedBrand, setSelectedBrand] = useState("All");
  const [selectedColor, setSelectedColor] = useState("All");
  const [selectedSize, setSelectedSize] = useState("All");
  const [selectedClothingType, setSelectedClothingType] = useState("All");
  const [selectedShoeSize, setSelectedShoeSize] = useState("All");
  const [currentProductPage, setCurrentProductPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState({ clothingType: true, price: true, brand: false, color: true, size: true, shoeSize: true });
  const [isResettingFilters, setIsResettingFilters] = useState(false);
  const [catalogProducts, setCatalogProducts] = useState<StoreProduct[]>([]);
  const [storeCategories, setStoreCategories] = useState<Array<{ id: string; name: string; slug: string; _count: { products: number } }>>([]);
  const [homePlacements, setHomePlacements] = useState<Array<{ section: string; position: number; product: StoreProduct }>>([]);
  const [homeSections, setHomeSections] = useState<Array<{ key: string; eyebrow: string | null; title: string; imageUrl?: string | null; metadata?: { titleFa?: string; titleFaEncoded?: string; eyebrowFaEncoded?: string; descriptionFaEncoded?: string; ctaLabelFaEncoded?: string; ctaUrlFaEncoded?: string; mobileImageUrl?: string | null; heroImages?: string[]; heroTitleVisible?: boolean } | null; description: string | null; ctaLabel: string | null; ctaUrl: string | null }>>([]);
  const [storeError, setStoreError] = useState("");
  const [wishlist, setWishlist] = useState<StoreProduct[]>(() => {
    try { return JSON.parse(localStorage.getItem("madar-wishlist") ?? "[]"); } catch { return []; }
  });
  const [cart, setCart] = useState<CartItem[]>(() => {
    try { return JSON.parse(localStorage.getItem("madar-cart") ?? "[]"); } catch { return []; }
  });
  const categoryShowcaseRef = useRef<HTMLElement>(null);
  const weeklyEditRef = useRef<HTMLElement>(null);
  const signatureRef = useRef<HTMLElement>(null);
  const bestSellersRef = useRef<HTMLElement>(null);
  const memberRef = useRef<HTMLElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const editCardRefs = useRef<(HTMLElement | null)[]>([]);
  const bestSellerCardRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    localStorage.setItem("madar-language", selectedLanguage);
    return applySiteLanguage(selectedLanguage);
  }, [selectedLanguage]);

  useEffect(() => {
    if (!searchOpen) setSearchQuery("");
  }, [searchOpen]);

  useEffect(() => {
    localStorage.setItem("madar-currency", selectedCurrency);
  }, [selectedCurrency]);

  useEffect(() => {
    const controller = new AbortController();
    const adaptProduct = (product: ApiProduct): StoreProduct => (registerProductNameFa(product.name, product.nameFa), registerTextFa(product.description, product.descriptionFa), { id: product.id, slug: product.slug, name: product.name, detail: product.description ?? product.categories?.join(" · ") ?? "Madar Style", brand: product.brand, image: product.image, categories: product.categories ?? [], variants: product.variants ?? [], price: `$${Number(product.variants?.[0]?.price ?? 0)}` });
    const loadStorefront = () => Promise.all([
      fetch(`${API_URL}/store/home`, { signal: controller.signal, cache: "no-store" }).then((response) => { if (!response.ok) throw new Error("Home data request failed."); return response.json(); }),
      fetch(`${API_URL}/store/products?limit=100`, { signal: controller.signal, cache: "no-store" }).then((response) => { if (!response.ok) throw new Error("Catalog request failed."); return response.json(); }),
    ]).then(([home, catalog]) => {
      setStoreCategories(home.categories);
      setHomeSections(home.sections);
      setCatalogProducts(catalog.items.map(adaptProduct));
      setHomePlacements(home.placements.map((placement: ApiPlacement) => ({ ...placement, product: adaptProduct(placement.product) })));
      setStoreError("");
    }).catch((error) => { if (error.name !== "AbortError") setStoreError("The store catalog is temporarily unavailable."); });
    const refreshFromMessage = (event: MessageEvent) => { if (event.origin === window.location.origin && event.data?.type === "homepage-updated") void loadStorefront(); };
    const refreshFromStorage = (event: StorageEvent) => { if (event.key === "madar-homepage-updated") void loadStorefront(); };
    void loadStorefront();
    window.addEventListener("message", refreshFromMessage);
    window.addEventListener("storage", refreshFromStorage);
    return () => { controller.abort(); window.removeEventListener("message", refreshFromMessage); window.removeEventListener("storage", refreshFromStorage); };
  }, []);

  const weeklyProducts = homePlacements.filter((placement) => placement.section === "WEEKLY_EDIT").sort((a, b) => a.position - b.position).map((placement, index) => ({ ...placement.product, className: index === 0 ? "edit-featured" : index === 1 ? "edit-tall" : "edit-standard" }));
  const bestSellerProducts = homePlacements.filter((placement) => placement.section === "BEST_SELLER").sort((a, b) => a.position - b.position).map((placement) => placement.product);
  const displayCategories = categories.map((category) => {
    const productCount = storeCategories.find((item) => item.name === category.name)?._count.products ?? 0;
    return { ...category, productCount, count: selectedLanguage === "fa" ? `${new Intl.NumberFormat("fa-IR").format(productCount)} محصول` : `${productCount} Items` };
  });
  const showcaseCategories = selectedLanguage === "fa" ? [...displayCategories].reverse() : displayCategories;
  const brands = [...new Set([
    ...catalogProducts.map((product) => product.brand).filter((brand): brand is string => Boolean(brand)),
    "Gucci", "Prada", "Chanel", "Dior", "Versace", "Burberry", "Balenciaga", "Louis Vuitton", "Zara", "Nike", "Adidas", "Ralph Lauren",
  ])];
  const heroSection = homeSections.find((section) => section.key === "hero");
  const configuredHeroImages = Array.isArray(heroSection?.metadata?.heroImages)
    ? heroSection.metadata.heroImages.filter(Boolean)
    : heroSection?.imageUrl ? [heroSection.imageUrl] : [];
  const heroUsesDefaultArtwork = configuredHeroImages.length === 0;
  const heroSlides = heroUsesDefaultArtwork
    ? [heroBackgrounds[0]]
    : configuredHeroImages.map((image) => `linear-gradient(rgba(20,14,10,.12),rgba(20,14,10,.12)),url(${JSON.stringify(image)})`);
  const announcementSection = homeSections.find((section) => section.key === "announcement");
  const signatureSection = homeSections.find((section) => section.key === "signature");
  const membershipSection = homeSections.find((section) => section.key === "membership");

  const normalizedSearchQuery = normalizeSearchText(searchQuery);
  const currentCurrency = currencyOptions.find((currency) => currency.code === selectedCurrency)!;
  const localizedSectionText = (section: typeof heroSection, field: "eyebrow" | "description") => {
    const value = section?.[field];
    if (selectedLanguage !== "fa") return value;
    const encoded = field === "eyebrow" ? section?.metadata?.eyebrowFaEncoded : section?.metadata?.descriptionFaEncoded;
    if (encoded) { try { return decodeURIComponent(encoded); } catch { /* Fall back to the default translation. */ } }
    return translateFa(value ?? "");
  };
  const localizedSectionCta = (section: typeof heroSection) => {
    if (selectedLanguage !== "fa") return section?.ctaLabel;
    if (section?.metadata?.ctaLabelFaEncoded) { try { return decodeURIComponent(section.metadata.ctaLabelFaEncoded); } catch { /* Fall back to the default translation. */ } }
    return translateFa(section?.ctaLabel ?? "");
  };
  const localizedSectionUrl = (section: typeof heroSection, fallback: string) => {
    if (selectedLanguage === "fa" && section?.metadata?.ctaUrlFaEncoded) {
      try { return decodeURIComponent(section.metadata.ctaUrlFaEncoded) || fallback; } catch { /* Fall back to the default URL. */ }
    }
    return section?.ctaUrl || fallback;
  };
  const localizedSectionTitle = (section: typeof heroSection) => {
    if (selectedLanguage !== "fa") return section?.title;
    if (section?.metadata?.titleFa?.trim()) return section.metadata.titleFa.trim();
    if (section?.metadata?.titleFaEncoded) { try { return decodeURIComponent(section.metadata.titleFaEncoded); } catch { /* Fall back to the default translation. */ } }
    return translateFa(section?.title ?? "");
  };
  const heroTitleWords = (localizedSectionTitle(heroSection) || "MADAR STYLE").trim().split(/\s+/);
  const selectLanguage = (code: string) => {
    setSelectedLanguage(code);
    setSelectedCurrency(code === "fa" ? "IRT" : "USD");
    setLanguageOpen(false);
  };
  const formatPrice = (price: string | number) => {
    const dollars = typeof price === "number" ? price : productPrice(price);
    const value = dollars * currentCurrency.rate;
    const locale = selectedLanguage === "fa" ? "fa-IR" : "en-US";
    if (selectedCurrency === "IRT") {
      const amount = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(Math.round(value));
      return selectedLanguage === "fa" ? `${amount} تومان` : `${amount} IRT`;
    }
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: selectedCurrency,
      currencyDisplay: selectedLanguage === "fa" ? "narrowSymbol" : "code",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };
  const profileName = storeUser
    ? selectedLanguage === "fa"
      ? `${translateFa(storeUser.firstName)} ${translateFa(storeUser.lastName)}`
      : `${translateEn(storeUser.firstName)} ${translateEn(storeUser.lastName)}`
    : "";
  const formatProfileOrderPrice = (order: { currency: string; grandTotal: number }) => {
    const dollars = order.currency === "IRT" ? order.grandTotal / 100000 : order.grandTotal;
    if (selectedCurrency === "IRT") {
      const amount = new Intl.NumberFormat(selectedLanguage === "fa" ? "fa-IR" : "en-US", { maximumFractionDigits: 0 }).format(Math.round(dollars * 100000));
      return selectedLanguage === "fa" ? `${amount} تومان` : `${amount} IRT`;
    }
    return new Intl.NumberFormat(selectedLanguage === "fa" ? "fa-IR" : "en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(dollars);
  };
  const announcementText = localizedSectionTitle(announcementSection) || (selectedLanguage === "fa"
    ? "ارسال رایگان برای خریدهای بالای ۲۰ میلیون تومان — بازگشت کالا تا ۳۰ روز"
    : "FREE SHIPPING ON ORDERS OVER 20 MILLION TOMANS — RETURNS WITHIN 30 DAYS");
  useEffect(() => {
    const message = document.querySelector<HTMLElement>(".shipping-message");
    if (message && message.textContent !== announcementText) message.textContent = announcementText;
  }, [announcementText]);
  const matchingCategories = displayCategories.filter((category) =>
    normalizeSearchText(`${category.name} ${translateFa(category.name)}`).includes(normalizedSearchQuery),
  );
  const matchingProducts = catalogProducts.filter((product) => {
    const searchableText = [
      product.name,
      translateFa(product.name),
      product.detail,
      translateFa(product.detail),
      ...(product.categories ?? []).flatMap((category) => [category, translateFa(category)]),
    ].join(" ");
    return normalizeSearchText(searchableText).includes(normalizedSearchQuery);
  });

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartSubtotal = cart.reduce((total, item) => total + productPrice(item.price) * item.quantity, 0);
  const isWished = (id: string) => wishlist.some((item) => item.id === id);
  const toggleWishlist = (product: StoreProduct) => setWishlist((items) =>
    items.some((item) => item.id === product.id) ? items.filter((item) => item.id !== product.id) : [...items, product],
  );
  const addToCart = (product: StoreProduct) => {
    setCart((items) => items.some((item) => item.id === product.id)
      ? items.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
      : [...items, { ...product, quantity: 1 }]);
    setShopPanel("cart");
  };
  const openProductFromSearch = (event: React.MouseEvent<HTMLAnchorElement>, product: StoreProduct) => {
    event.preventDefault();
    setProductDetailSlide(0);
    setSelectedProduct(product);
    setSearchOpen(false);
  };
  const updateQuantity = (id: string, change: number) => setCart((items) => items
    .map((item) => item.id === id ? { ...item, quantity: item.quantity + change } : item)
    .filter((item) => item.quantity > 0));

  useEffect(() => localStorage.setItem("madar-wishlist", JSON.stringify(wishlist)), [wishlist]);
  useEffect(() => localStorage.setItem("madar-cart", JSON.stringify(cart)), [cart]);
  useEffect(() => {
    if (!loginOpen || !storeUser) return;
    const token = localStorage.getItem("madar-store-token");
    if (!token) return;
    setProfileOrdersLoading(true);
    fetch(`${API_URL}/store/orders`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (response) => response.ok ? response.json() : Promise.reject(new Error("Orders unavailable")))
      .then((data) => setProfileOrders(data.orders ?? []))
      .catch(() => setProfileOrders([]))
      .finally(() => setProfileOrdersLoading(false));
  }, [loginOpen, storeUser]);
  useEffect(() => {
    if (!loginOpen || !storeUser) return;
    const refreshOrders = async () => {
      const token = localStorage.getItem("madar-store-token");
      if (!token) return;
      try {
        const response = await fetch(`${API_URL}/store/orders`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
        if (!response.ok) return;
        const data = await response.json();
        setProfileOrders(data.orders ?? []);
      } catch { /* keep the last visible order state during transient failures */ }
    };
    const timer = window.setInterval(() => void refreshOrders(), 3000);
    const handleOrderUpdate = () => void refreshOrders();
    window.addEventListener("storage", handleOrderUpdate);
    window.addEventListener("focus", handleOrderUpdate);
    return () => { window.clearInterval(timer); window.removeEventListener("storage", handleOrderUpdate); window.removeEventListener("focus", handleOrderUpdate); };
  }, [loginOpen, storeUser]);
  useEffect(() => {
    document.body.classList.toggle("shop-panel-open", shopPanel !== null || menuOpen || loginOpen || selectedProduct !== null);
    return () => document.body.classList.remove("shop-panel-open");
  }, [shopPanel, menuOpen, loginOpen, selectedProduct]);

  useEffect(() => {
    const closeWithEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setMenuOpen(false); setShopPanel(null); setLoginOpen(false); setSelectedProduct(null); }
    };
    window.addEventListener("keydown", closeWithEscape);
    return () => window.removeEventListener("keydown", closeWithEscape);
  }, []);

  const selectMenuItem = (label: string, href: string) => {
    setActiveMenu(label);
    setMenuOpen(false);
    if (activeCategory) setActiveCategory(null);
    window.history.pushState({}, "", `/${href}`);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => document.querySelector(href)?.scrollIntoView({ behavior: "smooth", block: "start" }));
    });
  };

  const openCategory = (name: string) => {
    const isAudience = clothingCategories.some((category) => category.name === name);
    const audience = isAudience ? name : (activeCategory && clothingCategories.some((category) => category.name === activeCategory) ? activeCategory : "Men");
    const productType = isAudience ? (activeCategory ? selectedProductType : "All") : name;
    setActiveCategory(audience);
    setActiveMenu("Shop");
    setSelectedProductType(productType);
    setCurrentProductPage(1);
    setSearchOpen(false);
    window.history.pushState({ category: audience, productType }, "", `/shop/${audience.toLowerCase()}${productType === "All" ? "" : `?type=${productType.toLowerCase()}`}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const selectProductType = (name: string) => {
    if (!activeCategory) return;
    setSelectedProductType(name);
    setCurrentProductPage(1);
    window.history.pushState({ category: activeCategory, productType: name }, "", `/shop/${activeCategory.toLowerCase()}${name === "All" ? "" : `?type=${name.toLowerCase()}`}`);
  };

  useEffect(() => {
    const syncCategoryWithHistory = () => {
      const nextCategory = categoryFromPath();
      setActiveCategory(nextCategory);
      if (nextCategory) setActiveMenu("Shop");
      setSelectedProductType(productTypeFromLocation());
    };
    window.addEventListener("popstate", syncCategoryWithHistory);
    return () => window.removeEventListener("popstate", syncCategoryWithHistory);
  }, []);

  useEffect(() => {
    if (activeCategory) return;

    const updateActiveSection = () => {
      const marker = window.scrollY + Math.min(180, window.innerHeight * 0.28);
      let current = sectionMenuMap[0].label;
      for (const section of sectionMenuMap) {
        const element = document.getElementById(section.id);
        if (element && element.offsetTop <= marker) current = section.label;
      }
      setActiveMenu(current);
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);
    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, [activeCategory]);

  const audienceCount = (audience: string, productType = selectedProductType) => catalogProducts.filter((product) => product.categories?.includes(audience) && (productType === "All" || product.categories?.includes(productType))).length;
  const categoryProducts = catalogProducts.filter((product) => (!activeCategory || product.categories?.includes(activeCategory)) && (selectedProductType === "All" || product.categories?.includes(selectedProductType)));
  const clothingProducts = categoryProducts.filter((product) => product.categories?.includes("Clothing"));
  const clothingTypeOptions = [...new Set(clothingProducts.map(clothingTypeForProduct))].sort();
  const isShoeCategory = selectedProductType === "Shoes";
  const shoeSizeOptions = activeCategory === "Children"
      ? ["All", "28", "29", "30", "31", "32", "33", "34", "35"]
      : activeCategory === "Women"
        ? ["All", "35", "36", "37", "38", "39", "40", "41"]
        : ["All", "39", "40", "41", "42", "43", "44", "45", "46"];
  const sizeOptions = isShoeCategory ? shoeSizeOptions : ["All", "XS", "S", "M", "L", "XL"];
  const brandForProduct = (product: StoreProduct) => product.brand ?? "Madar Style";
  const discountForProduct = (product: StoreProduct) => {
    const variant = product.variants?.find((item) => item.compareAtPrice !== null && item.compareAtPrice > item.price);
    if (!variant?.compareAtPrice || variant.compareAtPrice <= variant.price) return null;
    return {
      originalPrice: variant.compareAtPrice,
      salePrice: variant.price,
      percentage: Math.round(((variant.compareAtPrice - variant.price) / variant.compareAtPrice) * 100),
    };
  };
  const visibleCategoryProducts = categoryProducts.filter((product) =>
    productPrice(product.price) <= priceLimit
      && (selectedBrand === "All" || brandForProduct(product) === selectedBrand)
      && (selectedClothingType === "All" || (product.categories?.includes("Clothing") && clothingTypeForProduct(product) === selectedClothingType))
      && (selectedShoeSize === "All" || (product.categories?.includes("Shoes") && product.variants?.some((variant) => variant.size?.toLowerCase() === selectedShoeSize.toLowerCase())))
      && (selectedColor === "All" || product.variants?.some((variant) => variant.color?.toLowerCase() === selectedColor.toLowerCase()))
      && (selectedSize === "All" || product.variants?.some((variant) => variant.size?.toLowerCase() === selectedSize.toLowerCase())),
  );
  const productsPerPage = 12;
  const totalProductPages = Math.ceil(visibleCategoryProducts.length / productsPerPage);
  const activeProductPage = Math.min(currentProductPage, Math.max(1, totalProductPages));
  const paginatedCategoryProducts = visibleCategoryProducts.slice((activeProductPage - 1) * productsPerPage, activeProductPage * productsPerPage);
  const toggleFilter = (filter: keyof typeof filtersOpen) => setFiltersOpen((current) => ({ ...current, [filter]: !current[filter] }));

  useEffect(() => {
    setSelectedSize("All");
    setSelectedClothingType("All");
    setSelectedShoeSize("All");
  }, [activeCategory, selectedProductType]);

  useEffect(() => {
    setProductDetailSlide(0);
  }, [selectedProduct?.id]);

  useEffect(() => {
    if (!selectedProduct) return;
    const interval = window.setInterval(() => {
      setProductDetailSlide((current) => (current + 1) % 4);
    }, 2000);
    return () => window.clearInterval(interval);
  }, [selectedProduct?.id]);

  useEffect(() => {
    const closeSearch = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchOpen(false);
      }
      const target = event.target as Element;
      if (!target.closest(".language-selector")) setLanguageOpen(false);
    };
    const closeWithEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSearchOpen(false);
        setLanguageOpen(false);
      }
    };

    document.addEventListener("mousedown", closeSearch);
    document.addEventListener("keydown", closeWithEscape);
    return () => {
      document.removeEventListener("mousedown", closeSearch);
      document.removeEventListener("keydown", closeWithEscape);
    };
  }, []);

  useEffect(() => {
    if (heroSlides.length <= 1) {
      setActiveHeroBackground(0);
      return;
    }

    setActiveHeroBackground((current) => current % heroSlides.length);
    const timer = window.setInterval(() => {
      setActiveHeroBackground((current) => (current + 1) % heroSlides.length);
    }, 5200);

    return () => window.clearInterval(timer);
  }, [heroSlides.length]);

  useEffect(() => {
    const section = signatureRef.current;

    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSignatureVisible(true);
          observer.unobserve(entry.target);
        }
      },
      {
        threshold: 0.22,
        rootMargin: "0px 0px -10% 0px",
      },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [activeCategory]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        setVisibleEditCards((current) => {
          const next = new Set(current);

          entries.forEach((entry) => {
            const index = Number((entry.target as HTMLElement).dataset.editIndex);
            if (entry.isIntersecting) {
              next.add(index);
              observer.unobserve(entry.target);
            }
          });

          return next;
        });
      },
      {
        threshold: 0.18,
        rootMargin: "0px 0px -12% 0px",
      },
    );

    editCardRefs.current.forEach((card) => card && observer.observe(card));
    return () => observer.disconnect();
  }, [activeCategory, weeklyProducts.length]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        setVisibleBestSellerCards((current) => {
          const next = new Set(current);

          entries.forEach((entry) => {
            const index = Number((entry.target as HTMLElement).dataset.bestSellerIndex);
            if (entry.isIntersecting) {
              next.add(index);
              observer.unobserve(entry.target);
            }
          });

          return next;
        });
      },
      {
        threshold: 0.18,
        rootMargin: "0px 0px -12% 0px",
      },
    );

    bestSellerCardRefs.current.forEach((card) => card && observer.observe(card));
    return () => observer.disconnect();
  }, [activeCategory, bestSellerProducts.length]);

  useEffect(() => {
    const section = weeklyEditRef.current;

    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setWeeklyEditVisible(true);
          setVisibleEditCards(new Set(Array.from({ length: weeklyProducts.length }, (_, index) => index)));
          observer.unobserve(entry.target);
        }
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -30% 0px",
      },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [activeCategory, weeklyProducts.length]);

  useEffect(() => {
    const section = bestSellersRef.current;

    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setBestSellersVisible(true);
          setVisibleBestSellerCards(new Set(Array.from({ length: bestSellerProducts.length }, (_, index) => index)));
          observer.unobserve(entry.target);
        }
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -30% 0px",
      },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [activeCategory, bestSellerProducts.length]);

  useEffect(() => {
    const section = categoryShowcaseRef.current;

    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setCategoriesVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.22 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [activeCategory]);

  useEffect(() => {
    const section = memberRef.current;

    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setMemberVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [activeCategory]);

  return (
    <Fragment key={selectedLanguage}>
      <div className="announcement-bar" id="home">
        <div className="announcement-inner">
          <p className="shipping-message" data-no-translate>{announcementText}</p>

          <nav className="store-preferences" aria-label="Store preferences">
            <div className="language-selector">
              <button type="button" className={`preference-button ${selectedLanguage === "fa" ? "is-persian" : ""}`} aria-label="Choose language" aria-expanded={languageOpen} aria-haspopup="listbox" onClick={() => setLanguageOpen((open) => !open)}>
                <LanguageFlag code={selectedLanguage} />
                <ChevronDown />
              </button>
              {languageOpen && <div className="language-menu" role="listbox" aria-label="Choose language">{languageOptions.map((language) => <button className={`${language.code === selectedLanguage ? "active" : ""} ${language.code === "fa" ? "language-option-fa" : ""}`} type="button" role="option" aria-selected={language.code === selectedLanguage} onClick={() => selectLanguage(language.code)} key={language.code}><LanguageFlag code={language.code} /><b>{language.label}</b>{language.code === selectedLanguage && <i>✓</i>}</button>)}</div>}
            </div>
          </nav>
        </div>
      </div>

      <header className="main-header">
        <div className="header-inner">
          <button className={`mobile-menu ${menuOpen ? "is-open" : ""}`} type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen((open) => !open)}>
            <MenuIcon />
          </button>

          <a className="brand" href="#home" aria-label="Madar Style home"><MadarLogo shining /></a>

          <nav className="category-nav" aria-label="Product categories">
            {menuItems.map((item) => <a className={activeMenu === item.label ? "active" : ""} href={item.href} data-label={item.label} onClick={(event) => { event.preventDefault(); selectMenuItem(item.label, item.href); }} key={item.label}><span>{item.label}</span></a>)}
          </nav>

          <div className="header-actions">
            <div className="search-shell" ref={searchRef}>
              <label className={`search-box ${searchOpen ? "is-open" : ""}`}>
                <SearchIcon />
                <input
                  type="search"
                  placeholder={"Search products, categories\u2009..."}
                  aria-label="Search products"
                  aria-expanded={searchOpen}
                  aria-controls="search-panel"
                  value={searchQuery}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(event) => {
                    setSearchQuery(event.target.value);
                    setSearchOpen(true);
                  }}
                />
                {searchQuery && (
                  <button
                    className="search-clear"
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearchQuery("")}
                  >
                    ×
                  </button>
                )}
              </label>

              {searchOpen && (
                <div className="search-panel" id="search-panel" role="dialog" aria-label="Search suggestions">
                  {!normalizedSearchQuery ? (
                    <>
                      <div className="search-panel-section">
                        <p className="search-panel-label">SHOP BY CATEGORY</p>
                        <div className="search-category-list">
                          {displayCategories.map((category) => (
                            <button type="button" onClick={() => openCategory(category.name)} key={category.name}>
                              <span>{category.name}</span>
                              <small data-no-translate>{category.count}</small>
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="search-panel-section search-popular">
                        <p className="search-panel-label">POPULAR RIGHT NOW</p>
                        {bestSellerProducts.slice(0, 4).map((product) => (
                          <a href={`#${product.id}`} onClick={(event) => openProductFromSearch(event, product)} key={product.id}>
                            <span>{product.name}<small>{product.detail}</small></span>
                            <strong>{formatPrice(product.price)}</strong>
                          </a>
                        ))}
                      </div>
                    </>
                  ) : (
                    <>
                      {matchingCategories.length > 0 && (
                        <div className="search-panel-section">
                          <p className="search-panel-label">CATEGORIES</p>
                          <div className="search-matches-categories">
                            {matchingCategories.map((category) => (
                              <button type="button" onClick={() => openCategory(category.name)} key={category.name}>
                                {category.name}<small>{category.count}</small>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                      <div className="search-panel-section search-results">
                        <p className="search-panel-label">PRODUCTS</p>
                        {matchingProducts.length > 0 ? matchingProducts.slice(0, 6).map((product) => (
                          <a href={`#${product.id}`} onClick={(event) => openProductFromSearch(event, product)} key={product.id}>
                            <span className="search-result-mark"><MadarLogo /></span>
                            <span>{product.name}<small>{product.detail}</small></span>
                            <strong>{formatPrice(product.price)}</strong>
                          </a>
                        )) : (
                          <div className="search-empty">
                            <SearchIcon />
                            <p>No results for “{searchQuery}”</p>
                            <span>Try another product or category.</span>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
            <button className={`icon-action wishlist-action ${wishlist.length ? "has-items" : ""}`} type="button" onClick={() => setShopPanel("wishlist")} aria-label={`Wishlist, ${wishlist.length} items`}><HeartIcon />{wishlist.length > 0 && <span className="action-count">{wishlist.length}</span>}</button>
            <button className="icon-action" type="button" onClick={() => setShopPanel("cart")} aria-label={`Shopping bag, ${cartCount} items`}><BagIcon />{cartCount > 0 && <span className="action-count">{cartCount}</span>}</button>
            <button className="login-action" type="button" onClick={() => { if (!storeUser) { window.location.href = "/login"; return; } setLoginMessage(""); setLoginOpen(true); }}><UserIcon /><span>{storeUser ? "Profile" : "Login"}</span></button>
          </div>
        </div>
      </header>

      {storeError && <div className="store-data-status error" role="alert">{storeError}</div>}

      {menuOpen && (
        <div className="mobile-nav-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setMenuOpen(false); }}>
          <nav className="mobile-nav-panel" id="mobile-navigation" aria-label="Mobile navigation">
            <div className="mobile-nav-heading"><MadarLogo shining /><button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu">×</button></div>
            <p>Explore the collection</p>
            <div className="mobile-nav-links">
              {menuItems.map((item, index) => <a className={activeMenu === item.label ? "active" : ""} href={item.href} onClick={(event) => { event.preventDefault(); selectMenuItem(item.label, item.href); }} key={item.label}><span>0{index + 1}</span>{item.label}<b>→</b></a>)}
            </div>
            <div className="mobile-nav-footer">
              <button className="mobile-nav-account" type="button" onClick={() => {
                setMenuOpen(false);
                if (!storeUser) { window.location.href = "/login"; return; }
                setLoginMessage("");
                setLoginOpen(true);
              }}><UserIcon />{storeUser ? "Profile" : "Login"}</button>
              <button type="button" onClick={() => { setMenuOpen(false); setShopPanel("wishlist"); }}><HeartIcon /> Wishlist <span>{wishlist.length}</span></button>
              <button type="button" onClick={() => { setMenuOpen(false); setShopPanel("cart"); }}><BagIcon /> Shopping bag <span>{cartCount}</span></button>
            </div>
          </nav>
        </div>
      )}

      {shopPanel && (
        <div className="shop-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShopPanel(null); }}>
          <section className="shop-panel" role="dialog" aria-modal="true" aria-labelledby="shop-panel-title">
            <header className="shop-panel-header">
              <div><p>MADAR STYLE</p><h2 id="shop-panel-title">{shopPanel === "cart" ? "Shopping bag" : "Your wishlist"}</h2></div>
              <button type="button" onClick={() => setShopPanel(null)} aria-label="Close">×</button>
            </header>
            <div className="shop-panel-tabs">
              <button className={shopPanel === "wishlist" ? "active" : ""} type="button" onClick={() => setShopPanel("wishlist")}>Wishlist <span>{wishlist.length}</span></button>
              <button className={shopPanel === "cart" ? "active" : ""} type="button" onClick={() => setShopPanel("cart")}>Bag <span>{cartCount}</span></button>
            </div>
            <div className="shop-panel-items">
              {(shopPanel === "wishlist" ? wishlist : cart).length === 0 ? (
                <div className="shop-empty">{shopPanel === "cart" ? <BagIcon /> : <HeartIcon />}<h3>{selectedLanguage === "fa" ? (shopPanel === "cart" ? "سبد خرید شما خالی است" : "فهرست علاقه‌مندی‌های شما خالی است") : `Your ${shopPanel === "cart" ? "bag" : "wishlist"} is empty`}</h3><p>Discover something made for your style.</p><button type="button" onClick={() => setShopPanel(null)}>Continue shopping</button></div>
              ) : shopPanel === "wishlist" ? wishlist.map((product) => (
                <article className="shop-item" key={product.id}>
                  <div className="shop-item-image"><MadarLogo /></div><div className="shop-item-info"><p>{product.detail}</p><h3>{product.name}</h3><strong>{formatPrice(product.price)}</strong><div><button type="button" onClick={() => addToCart(product)}>Add to bag</button><button type="button" className="text-button cart-remove-button" aria-label="Remove from wishlist" onClick={() => toggleWishlist(product)}><TrashIcon /></button></div></div>
                </article>
              )) : cart.map((item) => (
                <article className="shop-item" key={item.id}>
                  <div className="shop-item-image"><MadarLogo /></div><div className="shop-item-info"><p>{item.detail}</p><h3>{item.name}</h3><strong>{formatPrice(item.price)}</strong><div className="quantity-row"><span className="quantity-control"><button type="button" onClick={() => updateQuantity(item.id, -1)}>−</button><b>{item.quantity}</b><button type="button" onClick={() => updateQuantity(item.id, 1)}>+</button></span><button type="button" className="text-button cart-remove-button" aria-label="Remove from bag" onClick={() => setCart((items) => items.filter((product) => product.id !== item.id))}><TrashIcon /></button></div></div>
                </article>
              ))}
            </div>
            {shopPanel === "cart" && cart.length > 0 && <footer className="shop-summary"><div><span>Subtotal</span><strong>{formatPrice(cartSubtotal)}</strong></div><p>Shipping and taxes calculated at checkout.</p><button type="button" onClick={() => { window.location.href = localStorage.getItem("madar-store-token") ? "/checkout" : "/login?next=/checkout"; }}>Proceed to checkout</button></footer>}
          </section>
        </div>
      )}

      {loginOpen && (
        <div className="login-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setLoginOpen(false); }}>
          <section className={`login-modal ${storeUser ? "profile-modal" : ""}`} role="dialog" aria-modal="true" aria-labelledby="login-title">
            <button className="login-close" type="button" onClick={() => setLoginOpen(false)} aria-label="Close login">×</button>
            {!storeUser && <div className="login-brand"><MadarLogo shining /></div>}
            {!storeUser && <><p className="login-eyebrow">WELCOME BACK</p><h2 id="login-title">Sign in to your account</h2><p className="login-intro">Access your wishlist, orders, and personal selections.</p></>}
            {storeUser && <h2 className="sr-only" id="login-title">Your profile</h2>}
            {storeUser ? <div className="profile-dashboard">
              <header className="profile-identity">
                <span className="profile-avatar"><AdminUserIcon /></span>
                <div><small>{selectedLanguage === "fa" ? "حساب شما" : "YOUR ACCOUNT"}</small><strong data-no-translate>{profileName}</strong><span>{storeUser.email}</span></div>
              </header>
              <div className="profile-actions" aria-label="Account shortcuts">
                <button type="button" onClick={() => { setLoginOpen(false); setShopPanel("wishlist"); }}><span className="profile-action-icon"><HeartIcon /></span><span><strong>{selectedLanguage === "fa" ? "علاقه‌مندی‌ها" : "Saved pieces"}</strong><small>{wishlist.length} {selectedLanguage === "fa" ? "محصول" : wishlist.length === 1 ? "item" : "items"}</small></span><i>→</i></button>
                <button type="button" onClick={() => { setLoginOpen(false); setShopPanel("cart"); }}><span className="profile-action-icon"><BagIcon /></span><span><strong>{selectedLanguage === "fa" ? "سبد خرید" : "Shopping bag"}</strong><small>{cartCount} {selectedLanguage === "fa" ? "محصول" : cartCount === 1 ? "item" : "items"}</small></span><i>→</i></button>
              </div>
              <section className="profile-orders">
                <div className="profile-section-heading"><div><small>{selectedLanguage === "fa" ? "تاریخچه سفارش‌ها" : "ORDER HISTORY"}</small><h3>{selectedLanguage === "fa" ? "سفارش‌های اخیر شما" : "Your recent orders"}</h3></div>{profileOrders.length > 0 && <span>{selectedLanguage === "fa" ? `${profileOrders.length} سفارش` : `${profileOrders.length} total`}</span>}</div>
{profileOrdersLoading ? <div className="profile-orders-loading"><i/><span>{selectedLanguage === "fa" ? "در حال بارگذاری سفارش‌ها…" : "Loading your orders…"}</span></div> : profileOrders.length ? <div className={`profile-order-list ${profileOrders.length > 3 ? "is-scrollable" : ""}`}>{profileOrders.map((order) => <article key={order.id}><span className="profile-order-bag"><BagIcon /></span><div><strong><OrderCode value={order.number} /></strong><small>{new Intl.DateTimeFormat(selectedLanguage === "fa" ? "fa-IR" : "en-US", { year: "numeric", month: "short", day: "numeric" }).format(new Date(order.placedAt))} · {order.itemCount} {selectedLanguage === "fa" ? "محصول" : order.itemCount === 1 ? "item" : "items"}</small></div><span><b data-no-translate>{formatProfileOrderPrice(order)}</b><em data-status={order.status}>{selectedLanguage === "fa" ? translateFa(order.status.replaceAll("_", " ").toUpperCase()) : order.status.replaceAll("_", " ")}</em></span></article>)}</div> : <div className="profile-orders-empty"><span><BagIcon /></span><div><strong>{selectedLanguage === "fa" ? "اولین سفارش شما از اینجا شروع می‌شود" : "Your story starts here"}</strong><p>{selectedLanguage === "fa" ? "هنوز سفارشی ثبت نکرده‌اید. محصولات مناسب استایل خود را پیدا کنید." : "You haven’t placed an order yet. Discover a piece made for you."}</p></div><button type="button" onClick={() => { setLoginOpen(false); document.getElementById("shop-categories")?.scrollIntoView({ behavior: "smooth" }); }}>{selectedLanguage === "fa" ? "مشاهده محصولات" : "Explore collection"}</button></div>}
              </section>
              <footer className="profile-footer"><button className="profile-signout" type="button" onClick={async () => { const token = localStorage.getItem("madar-store-token"); if (token) await fetch(`${API_URL}/auth/logout`, { method: "POST", headers: { Authorization: `Bearer ${token}` } }); localStorage.removeItem("madar-store-token"); localStorage.removeItem("madar-store-user"); setStoreUser(null); setLoginOpen(false); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 5H6.5A1.5 1.5 0 0 0 5 6.5v11A1.5 1.5 0 0 0 6.5 19H10M14 8l4 4-4 4M9 12h9" /></svg><span>{selectedLanguage === "fa" ? "خروج از حساب" : "Sign out"}</span></button></footer>
            </div> : <form className="login-form" onSubmit={async (event) => { event.preventDefault(); setLoginMessage(""); const form = new FormData(event.currentTarget); try { const response = await fetch("http://localhost:3000/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: form.get("email"), password: form.get("password"), remember: form.get("remember") === "on", accountType: "CUSTOMER" }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error ?? "Login failed."); localStorage.setItem("madar-store-token", data.token); localStorage.setItem("madar-store-user", JSON.stringify(data.user)); setStoreUser(data.user); setLoginMessage("Signed in successfully."); } catch (error) { setLoginMessage(error instanceof Error ? error.message : "Login failed."); } }}>
              <label><span>Email address</span><input type="email" name="email" autoComplete="email" placeholder="you@example.com" required /></label>
              <label><span>Password</span><span className="password-field"><input type={passwordVisible ? "text" : "password"} name="password" autoComplete="current-password" placeholder="Enter your password" minLength={4} required /><button type="button" onClick={() => setPasswordVisible((visible) => !visible)} aria-label={passwordVisible ? "Hide password" : "Show password"} aria-pressed={passwordVisible}><EyeIcon hidden={passwordVisible} /></button></span></label>
              <div className="login-options"><label><input type="checkbox" name="remember" /><span>Remember me</span></label><button type="button">Forgot password?</button></div>
              <button className="login-submit" type="submit">Sign in <span aria-hidden="true">→</span></button>
              {loginMessage && <p className="login-message" role="status">{loginMessage}</p>}
            </form>}
            {!storeUser && <p className="login-register">New to MADAR? <button type="button" onClick={() => { window.location.href = "/register"; }}>Create an account</button></p>}
          </section>
        </div>
      )}

      {selectedProduct && (
        <div className="product-detail-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedProduct(null); }}>
          <section className="product-detail-modal" role="dialog" aria-modal="true" aria-labelledby="product-detail-title">
            <button className="product-detail-close" type="button" onClick={() => setSelectedProduct(null)} aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
            <div className={`product-detail-visual product-detail-visual-${productDetailSlide + 1}`}>
              <div className="product-detail-slides" aria-hidden="true">{[0, 1, 2, 3].map((slide) => <div className={`product-detail-slide ${slide === productDetailSlide ? "active" : ""}`} key={slide}><MadarLogo shining /></div>)}</div>
              <span>Premium selection</span>
              <div className="product-detail-dots" aria-label="Product images">{[0, 1, 2, 3].map((slide) => <button className={slide === productDetailSlide ? "active" : ""} type="button" onClick={() => setProductDetailSlide(slide)} aria-label={`Show product image ${slide + 1}`} aria-current={slide === productDetailSlide ? "true" : undefined} key={slide}><i /></button>)}</div>
            </div>
            <div className="product-detail-content">
              {discountForProduct(selectedProduct) && <span className="product-discount-badge product-detail-discount" aria-label={`${discountForProduct(selectedProduct)!.percentage}% off`}><svg aria-hidden="true" viewBox="0 0 100 100"><path d="M 50 4 C 53.04 4 57.99 7.62 61.13 8.47 C 64.27 9.31 70.37 8.64 73 10.16 C 75.63 11.68 78.1 17.29 80.41 19.59 C 82.71 21.9 88.32 24.37 89.84 27 C 91.36 29.63 90.69 35.73 91.53 38.87 C 92.38 42.01 96 46.96 96 50 C 96 53.04 92.38 57.99 91.53 61.13 C 90.69 64.27 91.36 70.37 89.84 73 C 88.32 75.63 82.71 78.1 80.41 80.41 C 78.1 82.71 75.63 88.32 73 89.84 C 70.37 91.36 64.27 90.69 61.13 91.53 C 57.99 92.38 53.04 96 50 96 C 46.96 96 42.01 92.38 38.87 91.53 C 35.73 90.69 29.63 91.36 27 89.84 C 24.37 88.32 21.9 82.71 19.59 80.41 C 17.29 78.1 11.68 75.63 10.16 73 C 8.64 70.37 9.31 64.27 8.47 61.13 C 7.62 57.99 4 53.04 4 50 C 4 46.96 7.62 42.01 8.47 38.87 C 9.31 35.73 8.64 29.63 10.16 27 C 11.68 24.37 17.29 21.9 19.59 19.59 C 21.9 17.29 24.37 11.68 27 10.16 C 29.63 8.64 35.73 9.31 38.87 8.47 C 42.01 7.62 46.96 4 50 4 Z" /></svg><b>{discountForProduct(selectedProduct)!.percentage}%</b></span>}
              <p className="product-detail-eyebrow">MADAR COLLECTION</p>
              <h2 id="product-detail-title">{selectedProduct.name}</h2>
              <p className="product-detail-description">{selectedProduct.detail}</p>
              {discountForProduct(selectedProduct) ? <span className="product-detail-price product-detail-sale-price"><del>{formatPrice(discountForProduct(selectedProduct)!.originalPrice)}</del><strong>{formatPrice(discountForProduct(selectedProduct)!.salePrice)}</strong></span> : <strong className="product-detail-price">{formatPrice(selectedProduct.price)}</strong>}
              <dl className="product-detail-facts">
                <div><dt>Category</dt><dd>{selectedProduct.categories?.filter((category) => !clothingCategories.some((audience) => audience.name === category)).join(" · ") || "Collection"}</dd></div>
                <div><dt>For</dt><dd>{selectedProduct.categories?.find((category) => clothingCategories.some((audience) => audience.name === category)) || "All"}</dd></div>
                <div><dt>Available sizes</dt><dd>{[...new Set(selectedProduct.variants?.map((variant) => variant.size).filter(Boolean))].join(" · ") || "One size"}</dd></div>
                <div><dt>Colors</dt><dd>{[...new Set(selectedProduct.variants?.map((variant) => variant.color).filter(Boolean))].join(" · ") || "Standard"}</dd></div>
                <div><dt>Availability</dt><dd>{(selectedProduct.variants?.reduce((total, variant) => total + variant.stock, 0) ?? 0) > 0 ? "In stock" : "Out of stock"}</dd></div>
              </dl>
              <div className="product-detail-actions">
                <button type="button" onClick={() => { const product = selectedProduct; setSelectedProduct(null); addToCart(product); }}><BagIcon /> Add to bag</button>
                <button className={isWished(selectedProduct.id) ? "active" : ""} type="button" onClick={() => toggleWishlist(selectedProduct)}><HeartIcon />{isWished(selectedProduct.id) ? "Remove from wishlist" : "Add to wishlist"}</button>
              </div>
            </div>
          </section>
        </div>
      )}

      {activeCategory && (
          <main className="category-page" aria-labelledby="category-view-title">
            <header><div><p>MADAR COLLECTION</p><h1 id="category-view-title"><span>{activeCategory}</span>{selectedProductType !== "All" && <><i aria-hidden="true">/</i><span>{selectedProductType}</span></>}</h1><span>{categoryProducts.length} curated pieces selected for you</span></div></header>
            <div className="category-view-groups">
              <section className="category-view-group" aria-label="Choose audience">
                <span className="category-step-number" aria-hidden="true"><b>01</b></span>
                <div className="category-view-tabs" aria-label="Clothing categories">{clothingCategories.map((category) => <button className={category.name === activeCategory ? "active" : ""} type="button" onClick={() => openCategory(category.name)} key={category.name}><CategoryTabIcon name={category.name} /><span>{category.name}</span><b>{audienceCount(category.name)}</b></button>)}</div>
              </section>
              <section className="category-view-group" aria-label="Choose product type">
                <span className="category-step-number" aria-hidden="true"><b>02</b></span>
                <div className="category-view-tabs" aria-label="Product types"><button className={selectedProductType === "All" ? "active" : ""} type="button" onClick={() => selectProductType("All")}><CategoryTabIcon name="All" /><span>All</span><b>{activeCategory ? audienceCount(activeCategory) : catalogProducts.length}</b></button>{otherCategories.map((category) => <button className={category.name === selectedProductType ? "active" : ""} type="button" onClick={() => selectProductType(category.name)} key={category.name}><CategoryTabIcon name={category.name} /><span>{category.name}</span><b>{activeCategory ? audienceCount(activeCategory, category.name) : catalogProducts.filter((product) => product.categories?.includes(category.name)).length}</b></button>)}</div>
              </section>
            </div>
            <div className="category-shop-layout">
              <button className="mobile-filters-toggle" type="button" aria-expanded={mobileFiltersOpen} aria-controls="category-filters" onClick={() => setMobileFiltersOpen((open) => !open)} data-no-translate><span>{selectedLanguage === "fa" ? (mobileFiltersOpen ? "بستن فیلترها" : "نمایش فیلترها") : (mobileFiltersOpen ? "Hide filters" : "Show filters")}</span><b aria-hidden="true">{mobileFiltersOpen ? "−" : "+"}</b></button>
              <aside id="category-filters" className={`category-filters${mobileFiltersOpen ? " is-expanded" : ""}`} aria-label="Product filters">
                <span className="category-step-number" aria-hidden="true"><b>03</b></span>
                <div className="filter-heading"><div><small>REFINE</small><h2>Filters</h2></div><button className={`filter-reset-icon${isResettingFilters ? " is-resetting" : ""}`} type="button" aria-label="Reset" title="Reset" onAnimationEnd={() => setIsResettingFilters(false)} onClick={() => { setIsResettingFilters(true); setPriceLimit(400); setSelectedBrand("All"); setSelectedColor("All"); setSelectedSize("All"); setSelectedShoeSize("All"); setSelectedClothingType("All"); setCurrentProductPage(1); }}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4.7 9A8 8 0 1 1 4 14"/><path d="M4.7 4v5h5"/></svg></button></div>
                {(selectedProductType === "All" || selectedProductType === "Clothing") && <section className="filter-group"><button className="filter-toggle" type="button" onClick={() => toggleFilter("clothingType")} aria-expanded={filtersOpen.clothingType}><span>Clothing Type</span><b>{filtersOpen.clothingType ? "−" : "+"}</b></button>{filtersOpen.clothingType && <div className="filter-options category-filter-options clothing-type-filter-options">{["All", ...clothingTypeOptions].map((type) => <button className={selectedClothingType === type ? "active" : ""} type="button" onClick={() => { setSelectedClothingType(type); setCurrentProductPage(1); }} key={type}><span>{type === "All" ? "All Clothing Types" : type}</span><small>{type === "All" ? clothingProducts.length : clothingProducts.filter((product) => clothingTypeForProduct(product) === type).length}</small></button>)}</div>}</section>}
                <section className="filter-group"><button className="filter-toggle" type="button" onClick={() => toggleFilter("price")} aria-expanded={filtersOpen.price}><span>Price</span><b>{filtersOpen.price ? "−" : "+"}</b></button>{filtersOpen.price && <div className="filter-options price-filter"><div><span>{formatPrice(0)}</span><strong>Up to {formatPrice(priceLimit)}</strong></div><input type="range" min="50" max="400" step="10" value={priceLimit} onChange={(event) => { setPriceLimit(Number(event.target.value)); setCurrentProductPage(1); }} aria-label="Maximum price" /></div>}</section>
                <section className="filter-group"><button className="filter-toggle" type="button" onClick={() => toggleFilter("brand")} aria-expanded={filtersOpen.brand}><span>Brand</span><b>{filtersOpen.brand ? "−" : "+"}</b></button>{filtersOpen.brand && <div className="filter-options category-filter-options brand-filter-options">{["All", ...brands].map((brand) => <button className={selectedBrand === brand ? "active" : ""} type="button" onClick={() => { setSelectedBrand(brand); setCurrentProductPage(1); }} key={brand}><span>{brand === "All" ? "All Brands" : brand}</span><small>{brand === "All" ? categoryProducts.length : categoryProducts.filter((product) => brandForProduct(product) === brand).length}</small></button>)}</div>}</section>
                <section className="filter-group"><button className="filter-toggle color-filter-toggle" type="button" onClick={() => toggleFilter("color")} aria-expanded={filtersOpen.color}><span>Color</span><b>{filtersOpen.color ? "−" : "+"}</b></button>{filtersOpen.color && <div className="filter-options color-filter">{[["All","linear-gradient(135deg,#e7ded3 50%,#44382e 50%)"],["Black","#292725"],["White","#f7f5f0"],["Gray","#8b8b88"],["Brown","#8d6848"],["Cream","#e9ddc9"],["Beige","#cdbb9f"],["Blue","#526b83"],["Navy","#26384d"],["Green","#61705a"],["Red","#9f3d38"],["Burgundy","#652f38"],["Pink","#d7a7ad"]].map(([name,color]) => <button className={selectedColor === name ? "active" : ""} type="button" onClick={() => { setSelectedColor(name); setCurrentProductPage(1); }} key={name}><i style={{ background: color }} /><span>{name}</span></button>)}</div>}</section>
                <section className="filter-group"><button className="filter-toggle" type="button" onClick={() => toggleFilter("size")} aria-expanded={filtersOpen.size}><span>{isShoeCategory ? "Shoe Size (EU)" : "Size"}</span><b>{filtersOpen.size ? "−" : "+"}</b></button>{filtersOpen.size && <div className="filter-options size-filter">{sizeOptions.map((size) => <button className={selectedSize === size ? "active" : ""} type="button" onClick={() => { setSelectedSize(size); setCurrentProductPage(1); }} key={size}><span>{size}</span></button>)}</div>}</section>
                {selectedProductType === "All" && <section className="filter-group"><button className="filter-toggle" type="button" onClick={() => toggleFilter("shoeSize")} aria-expanded={filtersOpen.shoeSize}><span>Shoe Size (EU)</span><b>{filtersOpen.shoeSize ? "−" : "+"}</b></button>{filtersOpen.shoeSize && <div className="filter-options size-filter shoe-size-filter-options">{shoeSizeOptions.map((size) => <button className={selectedShoeSize === size ? "active" : ""} type="button" onClick={() => { setSelectedShoeSize(size); setCurrentProductPage(1); }} key={size}><span>{size}</span></button>)}</div>}</section>}
              </aside>
              <div className="category-results"><div className="category-results-bar"><span>{visibleCategoryProducts.length} results</span><small>{selectedBrand !== "All" && <>{selectedBrand} · </>}{selectedColor !== "All" ? selectedColor : "All colors"} · {selectedSize !== "All" ? selectedSize : "All sizes"}</small></div>{visibleCategoryProducts.length ? <><div className="category-view-grid">{paginatedCategoryProducts.map((product) => { const discount = discountForProduct(product); return <article className="clickable-product-card" role="button" tabIndex={0} onClick={() => setSelectedProduct(product)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") setSelectedProduct(product); }} key={product.id}><div className="category-product-image">{discount && <span className="product-discount-badge" aria-label={`${discount.percentage}% off`}><svg aria-hidden="true" viewBox="0 0 100 100"><path d="M 50 4 C 53.04 4 57.99 7.62 61.13 8.47 C 64.27 9.31 70.37 8.64 73 10.16 C 75.63 11.68 78.1 17.29 80.41 19.59 C 82.71 21.9 88.32 24.37 89.84 27 C 91.36 29.63 90.69 35.73 91.53 38.87 C 92.38 42.01 96 46.96 96 50 C 96 53.04 92.38 57.99 91.53 61.13 C 90.69 64.27 91.36 70.37 89.84 73 C 88.32 75.63 82.71 78.1 80.41 80.41 C 78.1 82.71 75.63 88.32 73 89.84 C 70.37 91.36 64.27 90.69 61.13 91.53 C 57.99 92.38 53.04 96 50 96 C 46.96 96 42.01 92.38 38.87 91.53 C 35.73 90.69 29.63 91.36 27 89.84 C 24.37 88.32 21.9 82.71 19.59 80.41 C 17.29 78.1 11.68 75.63 10.16 73 C 8.64 70.37 9.31 64.27 8.47 61.13 C 7.62 57.99 4 53.04 4 50 C 4 46.96 7.62 42.01 8.47 38.87 C 9.31 35.73 8.64 29.63 10.16 27 C 11.68 24.37 17.29 21.9 19.59 19.59 C 21.9 17.29 24.37 11.68 27 10.16 C 29.63 8.64 35.73 9.31 38.87 8.47 C 42.01 7.62 46.96 4 50 4 Z" /></svg><b>{discount.percentage}%</b></span>}<MadarLogo /><div className="product-card-actions"><button className={isWished(product.id) ? "active" : ""} type="button" onClick={(event) => { event.stopPropagation(); toggleWishlist(product); }} aria-label={`${isWished(product.id) ? "Remove from" : "Add to"} wishlist`}><HeartIcon /></button><button type="button" onClick={(event) => { event.stopPropagation(); addToCart(product); }} aria-label="Add to bag"><BagIcon /></button></div></div><div className="category-product-meta"><div><p>{product.detail}</p><h3>{product.name}</h3></div>{discount ? <span className="discounted-product-price"><del>{formatPrice(discount.originalPrice)}</del><strong>{formatPrice(product.price)}</strong></span> : <strong>{formatPrice(product.price)}</strong>}</div></article>; })}</div>{totalProductPages > 1 && <nav className="product-pagination" aria-label="Product pages"><button type="button" disabled={activeProductPage === 1} onClick={() => setCurrentProductPage(activeProductPage - 1)} aria-label="Previous page"><span>‹</span></button>{Array.from({ length: totalProductPages }, (_, index) => index + 1).map((page) => <button className={activeProductPage === page ? "active" : ""} type="button" onClick={() => { setCurrentProductPage(page); document.querySelector(".category-results")?.scrollIntoView({ behavior: "smooth", block: "start" }); }} aria-current={activeProductPage === page ? "page" : undefined} key={page}><span>{page}</span></button>)}<button type="button" disabled={activeProductPage === totalProductPages} onClick={() => setCurrentProductPage(activeProductPage + 1)} aria-label="Next page"><span>›</span></button></nav>}</> : <div className="category-no-results"><h3>No products match the selected filters</h3><button type="button" onClick={() => { setPriceLimit(400); setSelectedBrand("All"); setSelectedColor("All"); setSelectedSize("All"); setCurrentProductPage(1); }}>Clear filters</button></div>}</div>
            </div>
          </main>
      )}

      {!activeCategory && <main>
        <section className="hero" aria-label="Best collection" style={!heroUsesDefaultArtwork && heroSection?.imageUrl ? { "--hero-desktop-image": `url(${heroSection.imageUrl})`, "--hero-mobile-image": `url(${heroSection.metadata?.mobileImageUrl || heroSection.imageUrl})` } as React.CSSProperties : undefined}>
          <div className="hero-live-background" aria-hidden="true">
            {heroSlides.map((background, index) => (
              <span
                className={`hero-background-layer ${activeHeroBackground === index ? "active" : ""}`}
                style={{ background }}
                key={background}
              />
            ))}
          </div>
          {heroUsesDefaultArtwork && <div className="hero-fallback-video" aria-hidden="true">
            <video autoPlay muted loop playsInline preload="metadata">
              <source src="/images/b1c46e0b-3418-48bb-8973-ebcc839e177b.mp4" type="video/mp4" />
            </video>
            <div className="hero-video-neons">
              {Array.from({ length: 7 }, (_, index) => <i style={{ animationDelay: `${index * -.38}s` }} key={index} />)}
            </div>
          </div>}
          {heroSlides.length > 1 && <div className="hero-slide-dots" aria-label="Hero backgrounds">
            {heroSlides.map((_, index) => (
              <button
                type="button"
                className={activeHeroBackground === index ? "active" : ""}
                onClick={() => setActiveHeroBackground(index)}
                aria-label={`Show background ${index + 1}`}
                aria-current={activeHeroBackground === index ? "true" : undefined}
                key={index}
              />
            ))}
          </div>}
          {heroSection?.metadata?.heroTitleVisible !== false && <h1 className="hero-brand-title" aria-label={localizedSectionTitle(heroSection) || "Madar Style"}>
            {heroTitleWords.map((word, wordIndex) => <span className="hero-brand-word" key={`${word}-${wordIndex}`}>{word.split("").map((letter, letterIndex) => <span className={`hero-brand-letter${wordIndex === 0 ? " is-animated" : ""}`} data-letter={letter} style={wordIndex === 0 ? { animationDelay: `${letterIndex * 0.25}s` } : undefined} key={`${letter}-${letterIndex}`}>{letter}</span>)}</span>)}
          </h1>}
          <div className="hero-content">
            <p className="hero-eyebrow">{localizedSectionText(heroSection, "eyebrow")}</p>
            <p className="hero-description">{localizedSectionText(heroSection, "description")}</p>
            <div className="hero-actions">
              <a className="hero-primary" href={localizedSectionUrl(heroSection, "#weekly-edit")}>
                <svg className="hero-primary-shape" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <defs>
                    <radialGradient id="hero-button-glass" cx="28%" cy="18%" r="90%">
                      <stop offset="0" stopColor="#fff" stopOpacity=".3" />
                      <stop offset=".42" stopColor="#493a30" stopOpacity=".35" />
                      <stop offset="1" stopColor="#171310" stopOpacity=".28" />
                    </radialGradient>
                  </defs>
                  <path d="M 50 4 C 53.04 4 57.99 7.62 61.13 8.47 C 64.27 9.31 70.37 8.64 73 10.16 C 75.63 11.68 78.1 17.29 80.41 19.59 C 82.71 21.9 88.32 24.37 89.84 27 C 91.36 29.63 90.69 35.73 91.53 38.87 C 92.38 42.01 96 46.96 96 50 C 96 53.04 92.38 57.99 91.53 61.13 C 90.69 64.27 91.36 70.37 89.84 73 C 88.32 75.63 82.71 78.1 80.41 80.41 C 78.1 82.71 75.63 88.32 73 89.84 C 70.37 91.36 64.27 90.69 61.13 91.53 C 57.99 92.38 53.04 96 50 96 C 46.96 96 42.01 92.38 38.87 91.53 C 35.73 90.69 29.63 91.36 27 89.84 C 24.37 88.32 21.9 82.71 19.59 80.41 C 17.29 78.1 11.68 75.63 10.16 73 C 8.64 70.37 9.31 64.27 8.47 61.13 C 7.62 57.99 4 53.04 4 50 C 4 46.96 7.62 42.01 8.47 38.87 C 9.31 35.73 8.64 29.63 10.16 27 C 11.68 24.37 17.29 21.9 19.59 19.59 C 21.9 17.29 24.37 11.68 27 10.16 C 29.63 8.64 35.73 9.31 38.87 8.47 C 42.01 7.62 46.96 4 50 4 Z" />
                </svg>
                <span>{localizedSectionCta(heroSection) || "Shop now"}</span>
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </a>
            </div>
          </div>
        </section>

        <section
          ref={categoryShowcaseRef}
          className={`category-showcase ${categoriesVisible ? "is-visible" : ""}`}
          id="shop-categories"
          aria-label="Shop by category"
        >
          <div className="category-list">
            {showcaseCategories.map((category) => (
              <button className="category-card" type="button" onClick={() => openCategory(category.name)} aria-label={`Shop ${category.name}`} key={category.name}>
                <span className="category-circle" aria-hidden="true" />
                <span className="category-name">{category.name}</span>
                <span className="category-count" data-no-translate>{selectedLanguage === "fa" ? <><b>{new Intl.NumberFormat("fa-IR").format(category.productCount)}</b><span>محصول</span></> : category.count}</span>
              </button>
            ))}
            <span className="category-separators" aria-hidden="true">
              {Array.from({ length: showcaseCategories.length - 1 }, (_, index) => <i key={index} />)}
            </span>
          </div>
        </section>

        <section
          ref={weeklyEditRef}
          className={`weekly-edit ${weeklyEditVisible ? "is-visible" : ""}`}
          id="weekly-edit"
          aria-labelledby="weekly-edit-title"
        >
          <div className="edit-heading">
            <h2 id="weekly-edit-title">This week's edit</h2>
            <a href="/shop/men" onClick={(event) => { event.preventDefault(); openCategory("Men"); }}>View all</a>
          </div>
          <div className="edit-grid">
            {weeklyProducts.map((product, index) => (
              <article
                ref={(element) => { editCardRefs.current[index] = element; }}
                className={`edit-card clickable-product-card ${product.className} ${visibleEditCards.has(index) ? "is-visible" : ""}`}
                data-edit-index={index}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedProduct(product)}
                onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") setSelectedProduct(product); }}
                key={product.id}
              >
                <a className="edit-image" href={`#${product.id}`} onClick={(event) => event.preventDefault()} aria-label={product.name}>
                  {discountForProduct(product) && <span className="product-discount-badge" aria-label={`${discountForProduct(product)!.percentage}% off`}><svg aria-hidden="true" viewBox="0 0 100 100"><path d="M 50 4 C 53.04 4 57.99 7.62 61.13 8.47 C 64.27 9.31 70.37 8.64 73 10.16 C 75.63 11.68 78.1 17.29 80.41 19.59 C 82.71 21.9 88.32 24.37 89.84 27 C 91.36 29.63 90.69 35.73 91.53 38.87 C 92.38 42.01 96 46.96 96 50 C 96 53.04 92.38 57.99 91.53 61.13 C 90.69 64.27 91.36 70.37 89.84 73 C 88.32 75.63 82.71 78.1 80.41 80.41 C 78.1 82.71 75.63 88.32 73 89.84 C 70.37 91.36 64.27 90.69 61.13 91.53 C 57.99 92.38 53.04 96 50 96 C 46.96 96 42.01 92.38 38.87 91.53 C 35.73 90.69 29.63 91.36 27 89.84 C 24.37 88.32 21.9 82.71 19.59 80.41 C 17.29 78.1 11.68 75.63 10.16 73 C 8.64 70.37 9.31 64.27 8.47 61.13 C 7.62 57.99 4 53.04 4 50 C 4 46.96 7.62 42.01 8.47 38.87 C 9.31 35.73 8.64 29.63 10.16 27 C 11.68 24.37 17.29 21.9 19.59 19.59 C 21.9 17.29 24.37 11.68 27 10.16 C 29.63 8.64 35.73 9.31 38.87 8.47 C 42.01 7.62 46.96 4 50 4 Z" /></svg><b>{discountForProduct(product)!.percentage}%</b></span>}
                  {product.image ? <img src={product.image} alt={product.name} /> : <span className="edit-placeholder-logo"><MadarLogo /></span>}
                </a>
                <div className="product-card-actions"><button className={isWished(product.id) ? "active" : ""} type="button" onClick={(event) => { event.stopPropagation(); toggleWishlist(product); }} aria-label={`${isWished(product.id) ? "Remove from" : "Add to"} wishlist`}><HeartIcon /></button><button type="button" onClick={(event) => { event.stopPropagation(); addToCart(product); }} aria-label="Add to bag"><BagIcon /></button></div>
                <div className="edit-meta">
                  <div>
                    <h3>{product.name}</h3>
                    <p>{product.detail}</p>
                  </div>
                  {discountForProduct(product) ? <span className="discounted-product-price home-discounted-price"><del>{formatPrice(discountForProduct(product)!.originalPrice)}</del><strong>{formatPrice(product.price)}</strong></span> : <span>{formatPrice(product.price)}</span>}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section
          ref={signatureRef}
          className={`signature-banner ${signatureVisible ? "is-visible" : ""}`}
          id="signature-collection"
          aria-labelledby="signature-title"
        >
          <div className="signature-content">
          <p className="signature-eyebrow">{localizedSectionText(signatureSection, "eyebrow")}</p>
            <h2 id="signature-title">{localizedSectionTitle(signatureSection)}</h2>
          <p className="signature-description">{localizedSectionText(signatureSection, "description")}</p>
          <a className="signature-button" href={localizedSectionUrl(signatureSection, "#best-sellers")}><span>{localizedSectionCta(signatureSection)}</span></a>
          </div>
          <div className="signature-visual" aria-hidden="true" style={signatureSection?.imageUrl ? { backgroundImage: `url(${signatureSection.imageUrl})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined} />
        </section>

        <section
          ref={bestSellersRef}
          className={`best-sellers ${bestSellersVisible ? "is-visible" : ""}`}
          id="best-sellers"
          aria-labelledby="best-sellers-title"
        >
          <div className="best-sellers-heading">
            <h2 id="best-sellers-title">Best sellers</h2>
          </div>
          <div className="best-sellers-grid">
            {bestSellerProducts.map((product, index) => (
              <article
                ref={(element) => { bestSellerCardRefs.current[index] = element; }}
                className={`best-seller-card clickable-product-card ${visibleBestSellerCards.has(index) ? "is-visible" : ""}`}
                data-best-seller-index={index}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedProduct(product)}
                onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") setSelectedProduct(product); }}
                key={product.id}
              >
                <a className="best-seller-image" href={`#${product.id}`} onClick={(event) => event.preventDefault()} aria-label={product.name}>
                  {discountForProduct(product) && <span className="product-discount-badge" aria-label={`${discountForProduct(product)!.percentage}% off`}><svg aria-hidden="true" viewBox="0 0 100 100"><path d="M 50 4 C 53.04 4 57.99 7.62 61.13 8.47 C 64.27 9.31 70.37 8.64 73 10.16 C 75.63 11.68 78.1 17.29 80.41 19.59 C 82.71 21.9 88.32 24.37 89.84 27 C 91.36 29.63 90.69 35.73 91.53 38.87 C 92.38 42.01 96 46.96 96 50 C 96 53.04 92.38 57.99 91.53 61.13 C 90.69 64.27 91.36 70.37 89.84 73 C 88.32 75.63 82.71 78.1 80.41 80.41 C 78.1 82.71 75.63 88.32 73 89.84 C 70.37 91.36 64.27 90.69 61.13 91.53 C 57.99 92.38 53.04 96 50 96 C 46.96 96 42.01 92.38 38.87 91.53 C 35.73 90.69 29.63 91.36 27 89.84 C 24.37 88.32 21.9 82.71 19.59 80.41 C 17.29 78.1 11.68 75.63 10.16 73 C 8.64 70.37 9.31 64.27 8.47 61.13 C 7.62 57.99 4 53.04 4 50 C 4 46.96 7.62 42.01 8.47 38.87 C 9.31 35.73 8.64 29.63 10.16 27 C 11.68 24.37 17.29 21.9 19.59 19.59 C 21.9 17.29 24.37 11.68 27 10.16 C 29.63 8.64 35.73 9.31 38.87 8.47 C 42.01 7.62 46.96 4 50 4 Z" /></svg><b>{discountForProduct(product)!.percentage}%</b></span>}
                  {product.image ? <img src={product.image} alt={product.name} /> : <span className="best-seller-placeholder-logo"><MadarLogo /></span>}
                </a>
                <div className="product-card-actions"><button className={isWished(product.id) ? "active" : ""} type="button" onClick={(event) => { event.stopPropagation(); toggleWishlist(product); }} aria-label={`${isWished(product.id) ? "Remove from" : "Add to"} wishlist`}><HeartIcon /></button><button type="button" onClick={(event) => { event.stopPropagation(); addToCart(product); }} aria-label="Add to bag"><BagIcon /></button></div>
                <div className="best-seller-meta">
                  <div>
                    <h3>{product.name}</h3>
                    <p>{product.detail}</p>
                  </div>
                  {discountForProduct(product) ? <span className="discounted-product-price home-discounted-price"><del>{formatPrice(discountForProduct(product)!.originalPrice)}</del><strong>{formatPrice(product.price)}</strong></span> : <span>{formatPrice(product.price)}</span>}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section ref={memberRef} id="join" className={`member-section ${memberVisible ? "is-visible" : ""}`} aria-labelledby="member-title">
          <span className="member-signature" aria-hidden="true">
            <svg viewBox="0 0 64 72">
              <path d="M27 6c1.5 4 3 6 5 6s3.5-2 5-6c2 4 5 6 10 8l-7 10c-1 4-1 7 1 11l13 30c-13-3-31-3-44 0l13-30c2-4 2-7 1-11l-7-10c5-2 8-4 10-8Z" />
              <path d="m17 14 7 10c3 3 13 3 16 0l7-10M24 28h16M27 31 19 60M37 31l8 29M14 64c11-3 25-3 36 0" />
              <path className="member-signature-shine-line" d="M27 6c1.5 4 3 6 5 6s3.5-2 5-6c2 4 5 6 10 8l-7 10c-1 4-1 7 1 11l13 30c-13-3-31-3-44 0l13-30c2-4 2-7 1-11l-7-10c5-2 8-4 10-8Z" />
              <path className="member-signature-shine-line member-signature-shine-detail" d="m17 14 7 10c3 3 13 3 16 0l7-10M24 28h16M27 31 19 60M37 31l8 29M14 64c11-3 25-3 36 0" />
            </svg>
            <span className="member-signature-words"><strong>MADAR</strong><small>STYLE</small></span>
          </span>
          <div className="member-content">
            <h2 id="member-title">{localizedSectionTitle(membershipSection)}</h2>
          <p>{localizedSectionText(membershipSection, "description")}</p>
          <a className="member-button" href={localizedSectionUrl(membershipSection, "#join")}><span className="member-button-label">{localizedSectionCta(membershipSection)}</span></a>
          </div>
          <img className="member-lineup" src={membershipSection?.imageUrl ?? "/images/member-lineup.png"} alt="Madar Style community members" />
          <div className="member-footer-info">
            <span><span className="member-copyright-mark">©</span>2026 MADAR STYLE</span>
            <nav aria-label="Footer links"><a href="#shop-categories">Shop</a><a href="#join">Membership</a><a href="#join">Shipping &amp; Returns</a><a href="#join">Privacy</a><a href="#join">Contact</a></nav>
            <div>
              <span className="footer-social-icons">
                <a className="footer-social-icon" href="#join" aria-label="Instagram">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.25" /><circle className="social-icon-dot" cx="17.4" cy="6.7" r="1" /></svg>
                </a>
                <a className="footer-social-icon" href="#join" aria-label="Pinterest">
                  <svg className="pinterest-mark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0C5.372 0 0 5.372 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.406.042-3.442.218-.937 1.407-5.965 1.407-5.965s-.359-.72-.359-1.783c0-1.668.968-2.915 2.172-2.915 1.024 0 1.518.769 1.518 1.69 0 1.029-.655 2.569-.994 3.995-.283 1.195.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.208 0 1.032.397 2.138.893 2.74.098.119.112.223.083.344-.091.379-.293 1.194-.333 1.36-.053.219-.174.265-.402.16-1.499-.698-2.436-2.888-2.436-4.649 0-3.785 2.751-7.26 7.93-7.26 4.163 0 7.398 2.966 7.398 6.931 0 4.137-2.608 7.464-6.227 7.464-1.216 0-2.36-.632-2.752-1.379l-.748 2.848c-.271 1.042-1.002 2.349-1.492 3.146A12 12 0 1 0 12 0Z" /></svg>
                </a>
                <a className="footer-social-icon footer-telegram-icon" href="#join" aria-label="Telegram">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.45 3.34 18.3 20.1c-.24 1.18-.86 1.47-1.75.91l-4.8-3.54-2.32 2.23c-.25.26-.47.47-.96.47l.35-4.89 8.89-8.03c.39-.34-.08-.53-.6-.19L6.12 13.98 1.39 12.5c-1.03-.32-1.05-1.03.21-1.52L20.1 3.85c.86-.32 1.61.19 1.35-.51Z" /></svg>
                </a>
              </span>
              <a className="back-to-top-button" href="#home"><span>Back to top</span><b aria-hidden="true">↑</b></a>
            </div>
          </div>
        </section>

      </main>}

    </Fragment>
  );
}
