import { useTablePageSize } from "./useTablePageSize";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { applySiteLanguage, productSearchAliases, productSearchSource, registerProductNameFa, registerTextFa, translateFa } from "./i18n";
import AdminOrderDeleteButton from "./AdminOrderDeleteButton";
import AdminOrderNoteButton from "./AdminOrderNoteButton";
import OrderCode from "./OrderCode";
import { normalizeOrderCode } from "./order-code";
import { balanceOrderColumns } from "./order-table-layout";
import "./admin.css";
import "./admin-polish.css";

type IconName = "grid" | "bag" | "shirt" | "user" | "users" | "chart" | "tag" | "settings" | "search" | "bell" | "arrow" | "menu";
const API_URL = (import.meta.env.VITE_API_URL ?? "/api").replace(/\/$/, "");

const Icon = ({ name }: { name: IconName; }) => {
  const paths: Record<IconName, React.ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    bag: <><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>,
    shirt: <path d="m8 4-5 3 3 5 2-1v9h8v-9l2 1 3-5-5-3c-.6 1.4-1.9 2-4 2S8.6 5.4 8 4Z" />,
    user: <><circle cx="12" cy="8" r="3.5" /><path d="M5 21c.5-4.7 2.8-7 7-7s6.5 2.3 7 7" /></>,
    users: <><circle cx="9" cy="8" r="3" /><path d="M3 20c.4-4 2.5-6 6-6s5.6 2 6 6" /><path d="M16 5.5a3 3 0 0 1 0 5.8M16.5 14c2.7.5 4.2 2.5 4.5 5" /></>,
    chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20V7" /><path d="M2 20h22" /></>,
    tag: <><path d="M4 4h7l9 9-7 7-9-9V4Z" /><circle cx="8" cy="8" r="1" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.4-2.5 1a8 8 0 0 0-1.7-1L14.4 3h-4.8l-.4 3.1a8 8 0 0 0-1.7 1l-2.5-1-2 3.4L5.1 11a7 7 0 0 0 0 2L3 14.5l2 3.4 2.5-1a8 8 0 0 0 1.7 1l.4 3.1h4.8l.4-3.1a8 8 0 0 0 1.7-1l2.5 1 2-3.4-2.1-1.5a7 7 0 0 0 .1-1Z" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m16 16 5 5" /></>,
    bell: <><path d="M6 17h12l-1.5-2.5V10a4.5 4.5 0 0 0-9 0v4.5L6 17Z" /><path d="M10 20h4" /></>,
    arrow: <path d="m9 5 7 7-7 7" />,
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true">{paths[name]}</svg>;
};

const AdminLanguageFlag = ({ language }: { language: "en" | "fa"; }) => language === "en" ? (
  <svg className="admin-language-flag" viewBox="0 0 30 18" aria-hidden="true">
    <rect width="30" height="18" fill="#21468b" stroke="none" />
    <path d="M0 0 30 18M30 0 0 18" stroke="#fff" strokeWidth="4" />
    <path d="M0 0 30 18M30 0 0 18" stroke="#cf142b" strokeWidth="1.5" />
    <path d="M15 0v18M0 9h30" stroke="#fff" strokeWidth="6" />
    <path d="M15 0v18M0 9h30" stroke="#cf142b" strokeWidth="3.2" />
  </svg>
) : <span className="admin-language-flag admin-language-flag-fa" aria-hidden="true" />;

const navItems: { label: string; icon: IconName; count?: string; }[] = [
  { label: "Overview", icon: "grid" },
  { label: "Orders", icon: "bag" },
  { label: "Products", icon: "shirt" },
  { label: "Customers", icon: "users" },
  { label: "Analytics", icon: "chart" },
  { label: "Discounts", icon: "tag" },
  { label: "Homepage", icon: "grid" },
];

type AdminUser = { id: string; email: string; firstName: string; lastName: string; firstNameFa?: string | null; lastNameFa?: string | null; role: string; isActive?: boolean; isOnline?: boolean; };
const adminDisplayName = (user: { firstName: string; lastName: string; firstNameFa?: string | null; lastNameFa?: string | null }, language: string) => language === "fa" && user.firstNameFa && user.lastNameFa ? `${user.firstNameFa} ${user.lastNameFa}` : `${user.firstName} ${user.lastName}`;
type AdminItem = { id: string; name?: string; nameFa?: string | null; descriptionFa?: string | null; featured?: boolean; categories?: Array<{ categoryId: string; category: { id: string; name: string; }; }>; slug?: string; brand?: string; status?: string; number?: string; placedAt: string; user?: { firstName: string; lastName: string; firstNameFa?: string | null; lastNameFa?: string | null; }; email?: string; grandTotal?: string | number; currency?: string; paymentStatus?: string; customerNote?: string | null; items?: Array<{ productName: string; quantity: number; variantName?: string | null; }>; variants?: Array<{ price: string | number; stock: number; }>; images?: Array<{ id?: string; url: string; }>; _count?: { products?: number; orders?: number; }; isActive?: boolean; isOnline?: boolean; firstName?: string; lastName?: string; firstNameFa?: string | null; lastNameFa?: string | null; code?: string | null; value?: string | number; type?: string; originalPrice?: string | number; salePrice?: string | number; key?: string; sourceKey?: string; eyebrow?: string | null; title?: string; description?: string | null; imageUrl?: string | null; metadata?: { titleFa?: string; titleFaEncoded?: string; eyebrowFaEncoded?: string; descriptionFaEncoded?: string; ctaLabelFaEncoded?: string; ctaUrlFaEncoded?: string; mobileImageUrl?: string | null; heroImages?: string[]; heroTitleVisible?: boolean; } | null; ctaLabel?: string | null; ctaUrl?: string | null; };
type ApiError = { error?: string; };
type PaginationMeta = { page: number; limit: number; total: number; pages: number; };

type ProductImageSync = { productId: string; imageUrl: string; imageRemoved: boolean; previous: { id?: string; url: string; } | null; };
type HomepagePlacement = { id: string; section: "WEEKLY_EDIT" | "BEST_SELLER" | "SIGNATURE"; position: number; isActive: boolean; product: AdminItem; };

const HOMEPAGE_IMAGE_LIMIT = 2.5 * 1024 * 1024;
const homepageImageTypes = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/avif"];
const homepageImageCount = (count: number, language: "fa" | "en") => language === "fa" ? `${count.toLocaleString("fa-IR")} تصویر` : `${count} ${count === 1 ? "image" : "images"}`;
const homepageErrorFa: Record<string, string> = {
  "Title is required.": "عنوان الزامی است.",
  "Persian title is required.": "عنوان فارسی الزامی است.",
  "Title must be at most 100 characters.": "عنوان نباید بیشتر از ۱۰۰ نویسه باشد.",
  "Persian title must be at most 100 characters.": "عنوان فارسی نباید بیشتر از ۱۰۰ نویسه باشد.",
  "Title must be at most 200 characters.": "متن نباید بیشتر از ۲۰۰ نویسه باشد.",
  "Persian title must be at most 200 characters.": "متن فارسی نباید بیشتر از ۲۰۰ نویسه باشد.",
  "Eyebrow must be at most 100 characters.": "بالانویس نباید بیشتر از ۱۰۰ نویسه باشد.",
  "Persian eyebrow must be at most 100 characters.": "بالانویس فارسی نباید بیشتر از ۱۰۰ نویسه باشد.",
  "Description must be at most 500 characters.": "توضیحات نباید بیشتر از ۵۰۰ نویسه باشد.",
  "Persian description must be at most 500 characters.": "توضیحات فارسی نباید بیشتر از ۵۰۰ نویسه باشد.",
  "Button label must be at most 60 characters.": "متن دکمه نباید بیشتر از ۶۰ نویسه باشد.",
  "Persian button label must be at most 60 characters.": "متن دکمه فارسی نباید بیشتر از ۶۰ نویسه باشد.",
  "The button link must be a page on this site (starting with # or /).": "لینک دکمه باید صفحه‌ای از همین سایت باشد (با # یا / شروع شود).",
  "The hero banner can have at most 10 images.": "بنر اصلی حداکثر ۱۰ تصویر می‌تواند داشته باشد.",
  "Each image must be smaller than 2.5 MB.": "حجم هر تصویر باید کمتر از ۲٫۵ مگابایت باشد.",
  "Images must be PNG, JPEG, WebP, GIF or AVIF files.": "تصاویر باید فایل PNG، JPEG، WebP، GIF یا AVIF باشند.",
  "Announcement text must be between 1 and 200 characters.": "متن نوار اعلان باید بین ۱ تا ۲۰۰ نویسه باشد.",
  "Invalid request data.": "اطلاعات واردشده معتبر نیست.",
};
const homepageImageProblem = (file: File, language: "fa" | "en") => {
  if (!homepageImageTypes.includes(file.type)) return language === "fa" ? `«${file.name}» تصویر معتبر نیست. فقط PNG، JPEG، WebP، GIF یا AVIF مجاز است.` : `"${file.name}" is not a supported image. Use PNG, JPEG, WebP, GIF or AVIF.`;
  if (file.size > HOMEPAGE_IMAGE_LIMIT) return language === "fa" ? `حجم «${file.name}» بیشتر از ۲٫۵ مگابایت است.` : `"${file.name}" is larger than 2.5 MB.`;
  return "";
};
export const HeroImageGallery = ({ section, language }: { section: AdminItem; language: "fa" | "en"; }) => {
  const initial = section.metadata?.heroImages?.filter(Boolean) ?? (section.imageUrl ? [section.imageUrl] : []);
  const [images, setImages] = useState(initial);
  const move = (index: number, direction: -1 | 1) => setImages((current) => { const target = index + direction; if (!current[target]) return current; const next = [...current]; [next[index], next[target]] = [next[target], next[index]]; return next; });
  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    if ([...files].some((file) => homepageImageProblem(file, language)) || images.length + files.length > 10) return;
    const added = await Promise.all([...files].map((file) => new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(reader.error); reader.readAsDataURL(file); })));
    setImages((current) => [...current, ...added.filter((value) => !current.includes(value))]);
  };
  return <div className="hero-gallery-manager full"><input type="hidden" name="heroImages" value={JSON.stringify(images)} /><div className="hero-gallery-heading"><span>{language === "fa" ? "تصاویر اسلایدر بنر اصلی" : "Hero slider images"}</span><small>{homepageImageCount(images.length, language)}</small></div><div className="hero-gallery-add"><label><input type="file" accept="image/*" multiple onChange={(event) => void upload(event.target.files)} /><span>＋</span>{language === "fa" ? "انتخاب چند تصویر" : "Choose multiple images"}</label></div>{images.length > 0 && <ol className="hero-gallery-list">{images.map((image, index) => <li key={`${image.slice(0, 60)}-${index}`}><img src={image} alt="" /><b>{index + 1}</b><span><button type="button" disabled={index === 0} onClick={() => move(index, -1)}>↑</button><button type="button" disabled={index === images.length - 1} onClick={() => move(index, 1)}>↓</button><button type="button" className="danger" onClick={() => setImages((current) => current.filter((_, itemIndex) => itemIndex !== index))}>×</button></span></li>)}</ol>}</div>;
};

export const LegacyHomepageManager = ({ token, onUnauthorized, language }: { token: string; onUnauthorized: () => void; language: "fa" | "en"; }) => {
  const [allSections, setAllSections] = useState<AdminItem[]>([]);
  const [selectedHomepagePart, setSelectedHomepagePart] = useState<"announcement" | "hero" | "WEEKLY_EDIT" | "signature" | "BEST_SELLER" | "membership">("announcement");
  const [placements, setPlacements] = useState<HomepagePlacement[]>([]);
  const [products, setProducts] = useState<AdminItem[]>([]);
  const [selection, setSelection] = useState({ WEEKLY_EDIT: "", BEST_SELLER: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  useLayoutEffect(() => {
    document.querySelector<HTMLElement>(".admin-main")?.scrollTo({ top: 0, left: 0 });
    document.querySelector<HTMLElement>(".admin-content")?.scrollTo({ top: 0, left: 0 });
    window.scrollTo({ top: 0, left: 0 });
  }, []);
  const request = async <T,>(path: string, options: RequestInit = {}) => {
    const response = await fetch(`${API_URL}/admin${path}`, { ...options, headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...options.headers } });
    const data = response.status === 204 ? null : await response.json().catch(() => null) as T | ApiError | null;
    if ([401, 403].includes(response.status)) onUnauthorized();
    if (!response.ok) { const serverMessage = (data as ApiError | null)?.error ?? "Request failed."; throw new Error(language === "fa" ? (homepageErrorFa[serverMessage] ?? "ذخیره تغییرات ناموفق بود.") : serverMessage); }
    return data as T;
  };
  const load = async (silent = false) => {
    void silent;
    try { const data = await request<{ sections: AdminItem[]; placements: HomepagePlacement[]; products: AdminItem[]; }>("/homepage"); const prepared = data.sections.map((item) => item.key === "announcement" ? { ...item, sourceKey: item.key, key: "membership" } : item); setAllSections(prepared); setPlacements(data.placements); setProducts(data.products); setError(""); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Could not load homepage."); }
    finally { /* Keep the homepage layout stable while data refreshes. */ }
  };
  useEffect(() => { const timer = window.setTimeout(() => void load(), 0); return () => window.clearTimeout(timer); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const content = error || message;
    if (!content) return;
    const feedback = document.createElement("div");
    feedback.className = `admin-feedback ${error ? "error" : "success"} admin-dismissible-feedback admin-homepage-toast`;
    feedback.setAttribute("role", error ? "alert" : "status");
    const text = document.createElement("span");
    text.textContent = content;
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", language === "fa" ? "بستن پیام" : "Dismiss message");
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>';
    const dismiss = () => { setMessage(""); setError(""); };
    button.addEventListener("click", dismiss);
    feedback.append(text, button);
    document.body.append(feedback);
    const timer = window.setTimeout(dismiss, 4000);
    return () => { window.clearTimeout(timer); button.removeEventListener("click", dismiss); feedback.remove(); };
  }, [message, error, language]);
  const saveSection = async (event: React.FormEvent<HTMLFormElement>, section: AdminItem) => {
    event.preventDefault(); const form = new FormData(event.currentTarget);
    try {
      const title = String(form.get("title") ?? "").trim();
      const sectionKey = section.sourceKey ?? section.key;
      const heroImagesValue = form.get("heroImages");
      const heroImages = typeof heroImagesValue === "string" && heroImagesValue ? JSON.parse(heroImagesValue) as string[] : undefined;
      await request(`/homepage/sections/${section.id}`, { method: "PUT", body: JSON.stringify({ ...(language === "fa" ? { titleFa: title, eyebrowFa: form.get("eyebrow") || "", descriptionFa: form.get("description") || "", ctaLabelFa: form.get("ctaLabel") || "", ctaUrlFa: form.get("ctaUrl") || "" } : { title, eyebrow: form.get("eyebrow") || null, description: form.get("description") || null, ctaLabel: form.get("ctaLabel") || null, ctaUrl: form.get("ctaUrl") || null }), imageUrl: heroImages === undefined ? (form.get("imageUrl") || null) : (heroImages[0] ?? null), mobileImageUrl: form.get("mobileImageUrl") || null, ...(heroImages !== undefined ? { heroImages, heroTitleVisible: form.get("heroTitleVisible") === "on" } : {}), isActive: sectionKey === "announcement" || form.get("isActive") === "on" }) });
      localStorage.setItem("madar-homepage-updated", String(Date.now()));
      document.querySelector(".admin-save-success-toast")?.remove();
      const toast = document.createElement("div"); toast.className = "admin-feedback success admin-dismissible-feedback admin-homepage-toast admin-save-success-toast"; toast.setAttribute("role", "status");
      const toastText = document.createElement("span"); toastText.textContent = language === "fa" ? "تغییرات با موفقیت ذخیره شد." : "Changes saved successfully.";
      const toastClose = document.createElement("button"); toastClose.type = "button"; toastClose.setAttribute("aria-label", language === "fa" ? "بستن پیام" : "Dismiss message"); toastClose.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>';
      toastClose.onclick = () => toast.remove(); toast.append(toastText, toastClose); document.body.append(toast); window.setTimeout(() => toast.remove(), 4000);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Save failed."); }
  };
  const addProduct = async (section: "WEEKLY_EDIT" | "BEST_SELLER") => {
    const productId = selection[section]; if (!productId) return;
    const position = placements.filter((item) => item.section === section).length;
    try { await request("/homepage/placements", { method: "POST", body: JSON.stringify({ productId, section, position, isActive: true }) }); setSelection((current) => ({ ...current, [section]: "" })); setMessage(language === "fa" ? "محصول به صفحه اصلی اضافه شد." : "Product added to homepage."); await load(true); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Could not add product."); }
  };
  const removeProduct = async (id: string) => { try { await request(`/homepage/placements/${id}`, { method: "DELETE" }); await load(); } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not remove product."); } };
  const moveProduct = async (section: "WEEKLY_EDIT" | "BEST_SELLER", index: number, direction: -1 | 1) => {
    const list = placements.filter((item) => item.section === section).sort((a, b) => a.position - b.position); const target = index + direction; if (!list[target]) return;
    [list[index], list[target]] = [list[target], list[index]];
    try { await Promise.all(list.map((item, position) => request("/homepage/placements", { method: "POST", body: JSON.stringify({ productId: item.product.id, section, position, isActive: item.isActive }) }))); await load(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Could not reorder products."); }
  };
  useEffect(() => {
    if (selectedHomepagePart !== "hero") return;
    const timer = window.setTimeout(() => {
      const form = document.querySelector<HTMLFormElement>('.homepage-section-card:has(input[name="mobileImageUrl"])');
      const fields = form?.querySelector<HTMLElement>(".homepage-fields");
      const section = sections.find((item) => item.key === "hero");
      if (!form || !fields || !section || fields.querySelector(".hero-gallery-manager")) return;
      form.querySelector<HTMLInputElement>('input[name="imageUrl"]')?.closest("label")?.setAttribute("hidden", "");
      form.querySelector<HTMLInputElement>('input[name="mobileImageUrl"]')?.closest("label")?.setAttribute("hidden", "");
      const titleInput = form.querySelector<HTMLInputElement>('input[name="title"]');
      const titleLabel = titleInput?.closest("label");
      const saveButton = form.querySelector<HTMLButtonElement>(".homepage-save");
      if (saveButton) saveButton.textContent = language === "fa" ? "ذخیره" : "Save";
      if (titleInput && titleLabel) {
        const savedTitle = titleInput.value;
        titleLabel.className = "hero-title-visibility full";
        titleLabel.replaceChildren();
        const hiddenTitle = document.createElement("input"); hiddenTitle.type = "hidden"; hiddenTitle.name = "title"; hiddenTitle.value = savedTitle;
        const visible = document.createElement("input"); visible.type = "checkbox"; visible.name = "heroTitleVisible"; visible.defaultChecked = section.metadata?.heroTitleVisible !== false;
        const text = document.createElement("span"); text.textContent = language === "fa" ? 'نمایش عنوان " MADAR STYLE " روی بنر اصلی' : "Show title on hero banner";
        titleLabel.append(hiddenTitle, visible, text);
      }
      let images = section.metadata?.heroImages?.filter(Boolean) ?? (section.imageUrl ? [section.imageUrl] : []);
      const manager = document.createElement("div"); manager.className = "hero-gallery-manager full";
      const hidden = document.createElement("input"); hidden.type = "hidden"; hidden.name = "heroImages";
      const heading = document.createElement("div"); heading.className = "hero-gallery-heading";
      const label = document.createElement("span"); label.textContent = language === "fa" ? "تصاویر اسلایدر بنر اصلی" : "Hero slider images";
      const count = document.createElement("small"); heading.append(label, count);
      const add = document.createElement("div"); add.className = "hero-gallery-add";
      const uploadLabel = document.createElement("label"); const file = document.createElement("input"); file.type = "file"; file.accept = "image/*"; file.multiple = true;
      const plus = document.createElement("span"); plus.textContent = "＋"; uploadLabel.append(file, plus, language === "fa" ? "انتخاب چند تصویر" : "Choose multiple images");
      add.append(uploadLabel);
      const list = document.createElement("ol"); list.className = "hero-gallery-list";
      const render = () => { hidden.value = JSON.stringify(images); count.textContent = homepageImageCount(images.length, language); list.replaceChildren(...images.map((src, index) => { const item = document.createElement("li"); const preview = document.createElement("img"); preview.src = src; preview.alt = ""; const number = document.createElement("b"); number.textContent = String(index + 1); const actions = document.createElement("span"); const up = document.createElement("button"); up.type = "button"; up.textContent = "↑"; up.disabled = index === 0; const down = document.createElement("button"); down.type = "button"; down.textContent = "↓"; down.disabled = index === images.length - 1; const remove = document.createElement("button"); remove.type = "button"; remove.className = "danger"; remove.textContent = "×"; up.onclick = () => { [images[index - 1], images[index]] = [images[index], images[index - 1]]; render(); }; down.onclick = () => { [images[index + 1], images[index]] = [images[index], images[index + 1]]; render(); }; remove.onclick = () => { images = images.filter((_, itemIndex) => itemIndex !== index); render(); }; actions.append(up, down, remove); item.append(preview, number, actions); return item; })); };
      file.onchange = async () => { const chosen = [...file.files ?? []]; const problem = chosen.map((item) => homepageImageProblem(item, language)).find(Boolean); if (problem) { setError(problem); file.value = ""; return; } if (images.length + chosen.length > 10) { setError(language === "fa" ? "بنر اصلی حداکثر ۱۰ تصویر می‌تواند داشته باشد." : "The hero banner can have at most 10 images."); file.value = ""; return; } const uploaded = await Promise.all(chosen.map((upload) => new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(reader.error); reader.readAsDataURL(upload); }))); images = [...images, ...uploaded.filter((value) => !images.includes(value))]; render(); };
      manager.append(hidden, heading, add, list); fields.append(manager); render();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [selectedHomepagePart, allSections, language]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (selectedHomepagePart !== "signature" && selectedHomepagePart !== "membership") return;
    const bannerKey = selectedHomepagePart;
    const timer = window.setTimeout(() => {
      const form = document.querySelector<HTMLFormElement>(".homepage-editor-grid:not([hidden]) .homepage-section-card");
      const fields = form?.querySelector<HTMLElement>(".homepage-fields");
      const imageInput = form?.querySelector<HTMLInputElement>('input[name="imageUrl"]');
      if (!form || !fields || !imageInput) return;
      form.classList.add(bannerKey === "signature" ? "homepage-signature-card" : "homepage-membership-card");
      imageInput.type = "hidden";
      const saveButton = form.querySelector<HTMLButtonElement>(".homepage-save");
      if (saveButton) saveButton.textContent = language === "fa" ? "ذخیره" : "Save";
      const titleLabel = form.querySelector<HTMLInputElement>('input[name="title"]')?.closest("label");
      const eyebrowLabel = form.querySelector<HTMLInputElement>('input[name="eyebrow"]')?.closest("label");
      if (titleLabel && eyebrowLabel) {
        const titleLabelText = titleLabel.querySelector("span");
        if (titleLabelText) titleLabelText.textContent = language === "fa" ? "عنوان اصلی بنر" : "Banner main title";
        eyebrowLabel.classList.add("full");
        titleLabel.classList.add("full");
        eyebrowLabel.after(titleLabel);
      }
      imageInput.closest("label")?.setAttribute("hidden", "");
      if (fields.querySelector(".signature-image-manager")) return;
      let image = imageInput.value || (bannerKey === "membership" ? "/images/member-lineup.png" : "");
      const manager = document.createElement("div"); manager.className = "hero-gallery-manager signature-image-manager full";
      const heading = document.createElement("div"); heading.className = "hero-gallery-heading";
      const label = document.createElement("span"); label.textContent = bannerKey === "signature" ? (language === "fa" ? "تصویر بنر کالکشن ویژه" : "Signature banner image") : (language === "fa" ? "تصویر بنر عضویت" : "Membership banner image");
      const status = document.createElement("small"); heading.append(label, status);
      const add = document.createElement("div"); add.className = "hero-gallery-add";
      const uploadLabel = document.createElement("label"); const file = document.createElement("input"); file.type = "file"; file.accept = "image/*";
      const plus = document.createElement("span"); plus.textContent = "＋"; uploadLabel.append(file, plus, language === "fa" ? "انتخاب تصویر" : "Choose image"); add.append(uploadLabel);
      const list = document.createElement("ol"); list.className = "hero-gallery-list";
      const render = () => {
        imageInput.value = image;
        status.textContent = image ? (language === "fa" ? "۱ تصویر" : "1 image") : (language === "fa" ? "بدون تصویر" : "No image");
        list.replaceChildren();
        if (!image) return;
        const item = document.createElement("li"); const preview = document.createElement("img"); preview.src = image; preview.alt = "";
        const actions = document.createElement("span"); const remove = document.createElement("button"); remove.type = "button"; remove.className = "danger"; remove.textContent = "×";
        remove.onclick = () => { image = ""; file.value = ""; render(); };
        actions.append(remove); item.append(preview, actions); list.append(item);
      };
      file.onchange = () => {
        const selected = file.files?.[0]; if (!selected) return;
        const problem = homepageImageProblem(selected, language); if (problem) { setError(problem); file.value = ""; return; }
        const reader = new FileReader(); reader.onload = () => { image = String(reader.result); render(); }; reader.readAsDataURL(selected);
      };
      manager.append(heading, add, list); fields.append(manager); render();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [selectedHomepagePart, allSections, language]);
  const showProductSection = selectedHomepagePart === "WEEKLY_EDIT" || selectedHomepagePart === "BEST_SELLER";
  useEffect(() => {
    if (selectedHomepagePart !== "WEEKLY_EDIT" && selectedHomepagePart !== "BEST_SELLER") return;
    const productSection = selectedHomepagePart;
    const slotCount = productSection === "WEEKLY_EDIT" ? 8 : 4;
    let cleanup = () => {};
    const timer = window.setTimeout(() => {
      const addBox = document.querySelector<HTMLElement>(".homepage-products-card:not([hidden]) .homepage-add-product");
      const list = document.querySelector<HTMLElement>(".homepage-products-card:not([hidden]) .homepage-placement-list");
      if (!addBox || !list) return;
      const editorCard = list.closest<HTMLElement>(".homepage-products-card");
      editorCard?.classList.toggle("best-seller-admin-card", productSection === "BEST_SELLER");
      addBox.hidden = true;
      addBox.style.setProperty("display", "none", "important");
      const intro = addBox.previousElementSibling as HTMLElement | null;
      const introTitle = intro?.querySelector<HTMLElement>("h2");
      const introText = intro?.querySelector<HTMLElement>("p");
      if (introTitle) introTitle.hidden = true;
      if (introText) introText.textContent = language === "fa" ? "برای انتخاب یا تغییر محصول، روی کارت موردنظر کلیک کنید." : "Click a card to choose or replace its product.";
      const selectedProducts = placements.filter((item) => item.section === productSection).sort((a, b) => a.position - b.position);
      for (let index = selectedProducts.length; index < slotCount; index += 1) {
        const card = document.createElement("li");
        card.className = "homepage-empty-card";
        const image = document.createElement("span"); image.className = "homepage-no-image";
        const meta = document.createElement("div");
        const title = document.createElement("strong"); title.textContent = language === "fa" ? "برای انتخاب محصول کلیک کنید" : "Click to choose a product";
        const description = document.createElement("small");
        meta.append(title, description); card.append(image, meta); list.append(card);
      }
      let modal: HTMLElement | null = null;
      const closePicker = () => { modal?.remove(); modal = null; };
      const openPicker = (index: number) => {
        closePicker();
        const current = selectedProducts[index];
        modal = document.createElement("div"); modal.className = "visual-editor-backdrop weekly-card-picker-backdrop";
        const panel = document.createElement("aside"); panel.className = "visual-editor-panel weekly-card-picker";
        const header = document.createElement("header");
        const heading = document.createElement("div");
        const title = document.createElement("h2"); title.textContent = language === "fa" ? "انتخاب محصول برای این کارت" : "Choose a product for this card";
        heading.append(title);
        const close = document.createElement("button"); close.type = "button"; close.textContent = "×"; close.onclick = closePicker;
        header.append(heading, close);
        const search = document.createElement("input"); search.className = "weekly-product-search"; search.type = "search"; search.placeholder = language === "fa" ? "جست‌وجوی محصول…" : "Search products…"; search.setAttribute("aria-label", search.placeholder);
        const picker = document.createElement("div"); picker.className = "visual-product-picker";
        products.filter((product) => product.id === current?.product.id || !selectedProducts.some((item) => item.product.id === product.id)).forEach((product) => {
          const option = document.createElement("button"); option.type = "button";
          if (product.id === current?.product.id) option.classList.add("selected");
          if (product.images?.[0]?.url) { const preview = document.createElement("img"); preview.src = product.images[0].url; preview.alt = ""; option.append(preview); }
          else { const preview = document.createElement("i"); preview.textContent = "M"; option.append(preview); }
          const details = document.createElement("span"); const name = document.createElement("strong"); name.textContent = productDisplayName(product, language); const description = document.createElement("small"); const descriptionText = product.description?.trim() ?? ""; description.textContent = language === "fa" ? translateFa(descriptionText) : descriptionText; details.append(name, description);
          const mark = document.createElement("b"); mark.textContent = product.id === current?.product.id ? "✓" : "+"; option.append(details, mark);
          option.onclick = async () => {
            if (product.id === current?.product.id) { closePicker(); return; }
            option.disabled = true;
            try { if (current) await request(`/homepage/placements/${current.id}`, { method: "DELETE" }); await request("/homepage/placements", { method: "POST", body: JSON.stringify({ productId: product.id, section: productSection, position: index, isActive: true }) }); closePicker(); setMessage(language === "fa" ? "محصول این کارت تغییر کرد." : "This card was updated."); await load(true); }
            catch (reason) { option.disabled = false; setError(reason instanceof Error ? reason.message : "Could not update card."); }
          };
          picker.append(option);
        });
        const noResults = document.createElement("p"); noResults.className = "weekly-product-no-results"; noResults.hidden = true; noResults.textContent = language === "fa" ? "محصولی پیدا نشد." : "No products found.";
        search.oninput = () => {
          const query = search.value.trim().toLocaleLowerCase(language === "fa" ? "fa" : "en");
          let visibleCount = 0;
          picker.querySelectorAll<HTMLButtonElement>(":scope > button").forEach((option) => {
            const visible = !query || (option.textContent ?? "").toLocaleLowerCase(language === "fa" ? "fa" : "en").includes(query);
            option.hidden = !visible;
            if (visible) visibleCount += 1;
          });
          noResults.hidden = visibleCount !== 0;
        };
        panel.append(header, search, picker, noResults); modal.append(panel);
        modal.addEventListener("click", (event) => { if (event.target === modal) closePicker(); });
        document.body.append(modal);
      };
      const chooseCard = (event: Event) => {
        if ((event.target as Element).closest("button")) return;
        const card = (event.target as Element).closest("li");
        if (!card) return;
        const index = [...list.children].indexOf(card);
        if (index < 0) return;
        openPicker(index);
      };
      list.addEventListener("click", chooseCard);
      cleanup = () => { list.removeEventListener("click", chooseCard); closePicker(); };
    }, 0);
    return () => { window.clearTimeout(timer); cleanup(); };
  }, [selectedHomepagePart, placements, products, language]);
  useEffect(() => {
    if (selectedHomepagePart !== "WEEKLY_EDIT" && selectedHomepagePart !== "BEST_SELLER") return;
    const productSection = selectedHomepagePart;
    const timer = window.setTimeout(() => {
      const selectedProducts = placements.filter((item) => item.section === productSection).sort((a, b) => a.position - b.position);
      document.querySelectorAll<HTMLElement>(".homepage-products-card:not([hidden]) .homepage-placement-list > li").forEach((card, index) => {
        const description = card.querySelector<HTMLElement>("div > small");
        if (description) {
          const value = selectedProducts[index]?.product.description?.trim() ?? "";
          description.textContent = language === "fa" ? translateFa(value) : value;
        }
      });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [selectedHomepagePart, placements, language]);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      document.querySelectorAll<HTMLInputElement>('.homepage-section-card input[name="ctaUrl"]').forEach((input) => {
        const select = document.createElement("select");
        select.name = "ctaUrl";
        select.dir = language === "fa" ? "rtl" : "ltr";
        const destinations = language === "fa"
          ? [["#home", "بالای صفحه"], ["#shop-categories", "دسته‌بندی‌ها"], ["/shop/men", "صفحه فروشگاه"], ["#weekly-edit", "منتخب هفته"], ["#signature-collection", "کالکشن ویژه"], ["#best-sellers", "پرفروش‌ها"], ["#join", "عضویت"], ["/login", "صفحه ورود"]]
          : [["#home", "Home"], ["#shop-categories", "Categories"], ["/shop/men", "Shop page"], ["#weekly-edit", "Weekly Edit"], ["#signature-collection", "Signature Collection"], ["#best-sellers", "Best Sellers"], ["#join", "Membership"], ["/login", "Login page"]];
        destinations.forEach(([value, label]) => select.add(new Option(label, value)));
        if (input.value && !destinations.some(([value]) => value === input.value)) select.add(new Option(input.value, input.value));
        select.value = input.value || "#home";
        input.replaceWith(select);
      });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [selectedHomepagePart, language, allSections]);
  const sections = allSections
    .filter((item) => (item.sourceKey ?? item.key) === selectedHomepagePart)
    .map((item) => language === "fa" ? { ...item, eyebrow: homepageFieldFa(item, "eyebrow"), description: homepageFieldFa(item, "description"), ctaLabel: homepageFieldFa(item, "ctaLabel"), ctaUrl: homepageUrlFa(item) } : item);
  const labels: Record<string, string> = { announcement: language === "fa" ? "نوار اعلان" : "Announcement bar", hero: language === "fa" ? "بنر اصلی" : "Hero banner", signature: language === "fa" ? "بنر کالکشن ویژه" : "Signature banner", membership: language === "fa" ? "بنر عضویت" : "Membership banner" };
  const pickerParts = ["announcement", "hero", "WEEKLY_EDIT", "signature", "BEST_SELLER", "membership"] as const;
  return <section className="admin-resource-page admin-homepage-manager"><header><div><p>HOMEPAGE</p><h1>{language === "fa" ? "صفحه اصلی" : "Homepage layout"}</h1><span>{language === "fa" ? "بنرها و محصولات صفحه اصلی را از یک‌جا مدیریت کنید." : "Manage homepage banners and featured products in one place."}</span></div><a className="primary admin-preview-link" href="/" target="_blank" rel="noreferrer"><span>{language === "fa" ? "پیش‌نمایش سایت" : "Open preview"}</span><b aria-hidden="true">↗</b></a></header>{error && <div className="admin-feedback error">{error}</div>}{message && <div className="admin-feedback success">{message}</div>}<div className="homepage-group-heading"><span>01</span><div><h2>{language === "fa" ? "بنرها و محتوا" : "Banners & content"}</h2><p>{language === "fa" ? "متن، تصویر و لینک هر بخش" : "Text, imagery and links for each section"}</p></div></div><nav className="homepage-section-picker" aria-label={language === "fa" ? "انتخاب بخش صفحه اصلی" : "Choose homepage section"}>{pickerParts.map((part) => <button type="button" className={selectedHomepagePart === part ? "active" : ""} onClick={() => setSelectedHomepagePart(part)} key={part}>{part === "WEEKLY_EDIT" ? (language === "fa" ? "منتخب این هفته" : "Weekly Edit") : part === "BEST_SELLER" ? (language === "fa" ? "پرفروش‌ها" : "Best Sellers") : labels[part]}</button>)}</nav><div className="homepage-editor-grid" hidden={showProductSection}>
    {sections.filter((item) => ["hero", "signature", "membership"].includes(item.key ?? "")).map((item) => { const isAnnouncement = item.sourceKey === "announcement"; return <form className={`homepage-section-card${isAnnouncement ? " homepage-announcement-card" : ""}${item.key === "signature" ? " homepage-signature-card" : ""}`} onSubmit={(event) => void saveSection(event, item)} key={`${item.id}-${language}`}><div className="homepage-card-title"><div><small>{item.key}</small><h2>{isAnnouncement ? (language === "fa" ? "متن نوار اعلان" : "Announcement text") : labels[item.key ?? ""] ?? item.title}</h2></div><label className="homepage-active"><input type="checkbox" name="isActive" defaultChecked={item.isActive} /><span>{language === "fa" ? "فعال" : "Active"}</span></label></div>{item.imageUrl && <img className="homepage-image-preview" src={item.imageUrl} alt="" />}<div className="homepage-fields"><label><span>{isAnnouncement ? "" : language === "fa" ? "عنوان" : "Title"}</span><input name="title" defaultValue={language === "fa" ? homepageTitleFa(item) : item.title} required /></label><label><span>{language === "fa" ? "بالانویس" : "Eyebrow"}</span><input name="eyebrow" defaultValue={item.eyebrow ?? ""} /></label><label className="full"><span>{language === "fa" ? "توضیحات" : "Description"}</span><textarea name="description" defaultValue={item.description ?? ""} rows={3} /></label><label className="full"><span>{language === "fa" ? "آدرس تصویر دسکتاپ" : "Desktop image URL"}</span><input name="imageUrl" type="url" dir="ltr" defaultValue={item.imageUrl ?? ""} placeholder="https://…" /></label>{item.key === "hero" && <label className="full"><span>{language === "fa" ? "آدرس تصویر موبایل" : "Mobile image URL"}</span><input name="mobileImageUrl" type="url" dir="ltr" defaultValue={item.metadata?.mobileImageUrl ?? ""} placeholder="https://…" /></label>}<label><span>{language === "fa" ? "متن دکمه" : "Button label"}</span><input name="ctaLabel" defaultValue={item.ctaLabel ?? ""} /></label><label><span>{language === "fa" ? "لینک دکمه" : "Button link"}</span><input name="ctaUrl" dir="ltr" defaultValue={item.ctaUrl ?? ""} /></label></div><button className="primary homepage-save">{isAnnouncement ? (language === "fa" ? "ذخیره" : "Save") : (language === "fa" ? "ذخیره این بخش" : "Save section")}</button></form>; })}
  </div><div className="homepage-product-sections" hidden={!showProductSection}>{(["WEEKLY_EDIT", "BEST_SELLER"] as const).map((slot) => { const list = placements.filter((item) => item.section === slot).sort((a, b) => a.position - b.position); const available = products.filter((product) => !list.some((item) => item.product.id === product.id)); return <section className="homepage-products-card" hidden={selectedHomepagePart !== slot} key={slot}><div>{slot !== "WEEKLY_EDIT" && <small>{slot}</small>}<h2>{slot === "WEEKLY_EDIT" ? (language === "fa" ? "منتخب این هفته" : "Weekly Edit") : (language === "fa" ? "پرفروش‌ها" : "Best Sellers")}</h2><p>{language === "fa" ? "تصویر اصلی هر محصول به‌صورت خودکار نمایش داده می‌شود." : "Each product automatically uses its primary image."}</p></div><div className="homepage-add-product"><select value={selection[slot]} onChange={(event) => setSelection((current) => ({ ...current, [slot]: event.target.value }))}><option value="">{language === "fa" ? "انتخاب محصول…" : "Select a product…"}</option>{available.map((product) => <option value={product.id} key={product.id}>{productDisplayName(product, language)}</option>)}</select><button type="button" className="primary" disabled={!selection[slot]} onClick={() => void addProduct(slot)}>{language === "fa" ? "افزودن" : "Add"}</button></div><ol className="homepage-placement-list">{list.map((placement, index) => <li key={placement.id}>{placement.product.images?.[0]?.url ? <img src={placement.product.images[0].url} alt="" /> : <span className="homepage-no-image">M</span>}<div><strong>{productDisplayName(placement.product, language)}</strong><small>#{index + 1}</small></div><span className="homepage-order-actions"><button type="button" disabled={index === 0} onClick={() => void moveProduct(slot, index, -1)}>↑</button><button type="button" disabled={index === list.length - 1} onClick={() => void moveProduct(slot, index, 1)}>↓</button><button type="button" className="danger" onClick={() => void removeProduct(placement.id)}>×</button></span></li>)}</ol></section>; })}</div></section>;
};

const homepageTitleFa = (item: AdminItem) => {
  if (item.metadata?.titleFa) return item.metadata.titleFa;
  if (item.metadata?.titleFaEncoded) { try { return decodeURIComponent(item.metadata.titleFaEncoded); } catch { /* Fall back to the default translation. */ } }
  return translateFa(item.title ?? "");
};

const homepageFieldFa = (item: AdminItem, field: "eyebrow" | "description" | "ctaLabel") => {
  const encoded = field === "eyebrow" ? item.metadata?.eyebrowFaEncoded : field === "description" ? item.metadata?.descriptionFaEncoded : item.metadata?.ctaLabelFaEncoded;
  if (encoded) { try { return decodeURIComponent(encoded); } catch { /* Fall back to the default translation. */ } }
  return translateFa(item[field] ?? "");
};

const homepageUrlFa = (item: AdminItem) => {
  if (item.metadata?.ctaUrlFaEncoded) { try { return decodeURIComponent(item.metadata.ctaUrlFaEncoded); } catch { /* Fall back to the default URL. */ } }
  return item.ctaUrl ?? "";
};

const productStatusLabel = (status: string | undefined, language: "fa" | "en") => {
  const labels: Record<string, [string, string]> = { ACTIVE: ["فعال", "ACTIVE"], DRAFT: ["پیش‌نویس", "DRAFT"], ARCHIVED: ["بایگانی‌شده", "ARCHIVED"] };
  const entry = labels[status ?? ""];
  return entry ? entry[language === "fa" ? 0 : 1] : status ?? "";
};

const productDisplayName = (product: { name?: string; nameFa?: string | null; }, language: "fa" | "en") => (language === "fa" && product.nameFa?.trim() ? product.nameFa.trim() : product.name ?? "");

const makeProductSlug = (name: string) => {
  const readable = name.trim().toLowerCase().normalize("NFKC").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");
  return `${readable || "product"}-${Date.now().toString(36)}`;
};

const brandFa: Record<string, string> = { "Madar Style": "مادر استایل", Gucci: "گوچی", Prada: "پرادا", Chanel: "شنل", Dior: "دیور", Versace: "ورساچه", Burberry: "بربری", Balenciaga: "بالنسیاگا", "Louis Vuitton": "لویی ویتون", Zara: "زارا", Nike: "نایکی", Adidas: "آدیداس", "Ralph Lauren": "رالف لورن" };

const AdminFilterDropdown = ({ value, placeholder, options, onChange }: { value: string; placeholder: string; options: Array<{ value: string; label: string; }>; onChange: (value: string) => void; }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => { if (!ref.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  const selected = options.find((option) => option.value === value);
  return <div className={`admin-filter-dropdown ${open ? "open" : ""}`} ref={ref} data-no-translate><button type="button" className="admin-filter-dropdown-toggle" onClick={() => setOpen((current) => !current)} aria-expanded={open}><span>{selected?.label ?? placeholder}</span><svg viewBox="0 0 10 6" aria-hidden="true"><path d="m1 1 4 4 4-4" /></svg></button>{open && <div className="admin-filter-dropdown-menu" role="listbox"><button type="button" className={!value ? "selected" : ""} onClick={() => { onChange(""); setOpen(false); }}><span>{placeholder}</span>{!value && <b>✓</b>}</button>{options.map((option) => <button type="button" className={value === option.value ? "selected" : ""} onClick={() => { onChange(option.value); setOpen(false); }} role="option" aria-selected={value === option.value} key={option.value}><span>{option.label}</span>{value === option.value && <b>✓</b>}</button>)}</div>}</div>;
};

const AnalyticsRangeDropdown = ({ value, onChange }: { value: string; onChange: (value: string) => void; }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const options = ["7 days", "30 days", "90 days"];
  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => { if (!ref.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  return <div className={`admin-analytics-range ${open ? "open" : ""}`} ref={ref}>
    <button type="button" className="admin-analytics-range-toggle" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((current) => !current)}><span>{value}</span><svg viewBox="0 0 10 6" aria-hidden="true"><path d="m1 1 4 4 4-4" /></svg></button>
    {open && <div className="admin-analytics-range-menu" role="listbox">{options.map((option) => <button type="button" role="option" aria-selected={option === value} className={option === value ? "active" : ""} onClick={() => { onChange(option); setOpen(false); }} key={option}><span>{option}</span>{option === value && <b>✓</b>}</button>)}</div>}
  </div>;
};

const AdminProductFormDropdown = ({ name, placeholder, options, searchable = false, searchPlaceholder = "Search…", initialValue = "" }: { name: string; placeholder: string; options: Array<{ value: string; label: string; }>; searchable?: boolean; searchPlaceholder?: string; initialValue?: string; }) => {
  const [value, setValue] = useState(initialValue);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => { if (!ref.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  const selected = options.find((option) => option.value === value);
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const sourceQuery = productSearchSource(query).trim().toLocaleLowerCase();
  const sourceAliases = productSearchAliases(query).map((alias) => alias.toLocaleLowerCase());
  const visibleOptions = searchable ? options.filter((option) => { const label = option.label.toLocaleLowerCase(); return !normalizedQuery || label.includes(normalizedQuery) || label.includes(sourceQuery) || sourceAliases.some((alias) => label.includes(alias)); }) : options;
  return <div className={`admin-product-form-dropdown ${name === "brand" ? "brand-dropdown" : ""} ${open ? "open" : ""}`} ref={ref}>
    <select className="admin-product-form-native" name={name} value={value} onChange={(event) => setValue(event.target.value)} required tabIndex={-1} aria-hidden="true"><option value="" disabled>{placeholder}</option>{options.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}</select>
    <button type="button" className="admin-product-form-dropdown-toggle" onClick={() => { setOpen((current) => !current); setQuery(""); }} aria-expanded={open}><span>{selected?.label ?? placeholder}</span><svg viewBox="0 0 10 6" aria-hidden="true"><path d="m1 1 4 4 4-4" /></svg></button>
    {open && <div className="admin-product-form-dropdown-menu" role="listbox">{searchable && <input className="admin-product-dropdown-search" value={query} onChange={(event) => setQuery(event.currentTarget.value)} onInput={(event) => setQuery(event.currentTarget.value)} onMouseDown={(event) => event.stopPropagation()} onClick={(event) => event.stopPropagation()} onKeyDown={(event) => { event.stopPropagation(); if (event.key === "Escape") setOpen(false); }} placeholder={searchPlaceholder} autoFocus />}{visibleOptions.map((option) => <button type="button" className={value === option.value ? "selected" : ""} role="option" aria-selected={value === option.value} onClick={() => { setValue(option.value); setOpen(false); setQuery(""); }} key={option.value}><span>{option.label}</span>{value === option.value && <b>✓</b>}</button>)}{searchable && !visibleOptions.length && <small className="admin-product-dropdown-empty">{query ? "نتیجه‌ای پیدا نشد" : ""}</small>}</div>}
  </div>;
};

const MAX_PRODUCT_IMAGE_BYTES = 2 * 1024 * 1024;
const AdminProductImagePicker = ({ language, initialImage = "", editing = false }: { language: "fa" | "en"; initialImage?: string; editing?: boolean }) => {
  const [image, setImage] = useState(initialImage);
  const [imageError, setImageError] = useState("");
  const chooseImage = (file?: File) => {
    if (!file) return;
    if (!/^image\/(png|jpe?g|webp|gif|avif)$/.test(file.type)) { setImageError(language === "fa" ? "فقط تصویر PNG، JPG، WEBP، GIF یا AVIF مجاز است." : "Only PNG, JPG, WEBP, GIF or AVIF images are allowed."); return; }
    if (file.size > MAX_PRODUCT_IMAGE_BYTES) { setImageError(language === "fa" ? "حجم تصویر باید کمتر از ۲ مگابایت باشد." : "The image must be smaller than 2 MB."); return; }
    setImageError("");
    const reader = new FileReader();
    reader.onload = () => setImage(String(reader.result));
    reader.readAsDataURL(file);
  };
  return <div className="admin-product-image-picker full">
    <input type="hidden" name="imageUrl" value={image} readOnly />
    {editing && <input type="hidden" name="imageRemoved" value={image === "" && initialImage !== "" ? "1" : ""} readOnly />}
    <span className="admin-product-image-title">{language === "fa" ? "تصویر اصلی محصول" : "Primary product image"}</span>
    <label className={image ? "has-image" : ""}>
      <input type="file" accept="image/*" onChange={(event) => chooseImage(event.target.files?.[0])} />
      {image ? <img src={image} alt="" /> : <span className="admin-product-image-plus">＋</span>}
      <b>{image ? (language === "fa" ? "تغییر تصویر" : "Replace image") : (language === "fa" ? "انتخاب تصویر" : "Choose image")}</b>
    </label>
    {imageError && <small role="alert" style={{ color: "#a33", gridColumn: "1/-1" }}>{imageError}</small>}
    {image && <button type="button" className="admin-product-image-remove" onClick={() => setImage("")} aria-label={language === "fa" ? "حذف تصویر" : "Remove image"}>×</button>}
  </div>;
};

const AdminLogin = ({ onLogin }: { onLogin: (token: string, user: AdminUser) => void; }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  return <main className="admin-login-page"><form onSubmit={async (event) => { event.preventDefault(); setLoading(true); setError(""); try { const response = await fetch(`${API_URL}/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password, remember: true, accountType: "ADMIN" }) }); const data = await response.json() as { token?: string; user?: AdminUser; error?: string; }; if (!response.ok || !data.token || !data.user) throw new Error(data.error ?? "Login failed."); if (!["ADMIN", "STAFF"].includes(data.user.role)) { await fetch(`${API_URL}/auth/logout`, { method: "POST", headers: { Authorization: `Bearer ${data.token}` } }); throw new Error("Administrator access required."); } onLogin(data.token, data.user); } catch (reason) { setError(reason instanceof Error ? reason.message : "Login failed."); } finally { setLoading(false); } }}><div className="admin-login-mark">M</div><p>MADAR STYLE ADMIN</p><h1>Store administration</h1><span>Sign in with an administrator account to continue.</span><label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label><label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={4} required /></label>{error && <strong className="admin-form-error">{error}</strong>}<button type="submit" disabled={loading}>{loading ? "Signing in…" : "Sign in"}</button><a href="/">Return to store</a></form></main>;
};

const AdminManagement = ({ section, token, onUnauthorized, language, initialSearch = "" }: { section: string; token: string; onUnauthorized: () => void; language: "fa" | "en"; initialSearch?: string; }) => {
  const [items, setItems] = useState<AdminItem[]>([]);
  const [categories, setCategories] = useState<Array<{ id: string; name: string; }>>([]);
  const [discountProducts, setDiscountProducts] = useState<AdminItem[]>([]);
  const [selectedAudience, setSelectedAudience] = useState("");
  const [selectedProductType, setSelectedProductType] = useState("");
  const [search, setSearch] = useState(initialSearch);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [editingProduct, setEditingProduct] = useState<AdminItem | null>(null);
  useEffect(() => { if (!editingProduct) return; const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setEditingProduct(null); }; document.addEventListener("keydown", onKey); return () => document.removeEventListener("keydown", onKey); }, [editingProduct]);
  useEffect(() => { if (!showCreate) return; const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setShowCreate(false); }; document.addEventListener("keydown", onKey); return () => document.removeEventListener("keydown", onKey); }, [showCreate]);
  const [page, setPage] = useState(1);
  const tablePageSize = useTablePageSize(section);
  useEffect(() => { setPage(1); }, [tablePageSize]);
  const [pagination, setPagination] = useState<PaginationMeta>({ page: 1, limit: 10, total: 0, pages: 1 });
  const previousLoadContext = useRef({ section, selectedAudience, selectedProductType });
  const previousProductSearch = useRef(search);
  const endpoint = section === "Homepage" ? "/homepage" : `/${section.toLowerCase()}`;
  const request = async <T,>(path: string, options: RequestInit = {}): Promise<T> => { const response = await fetch(`${API_URL}/admin${path}`, { ...options, headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...options.headers } }); const data = response.status === 204 ? null : await response.json().catch(() => null) as T | ApiError | null; if (response.status === 401 || response.status === 403) onUnauthorized(); if (!response.ok) { const message = (data as ApiError | null)?.error ?? "Request failed."; throw new Error(language === "fa" ? translateFa(message) : message); } return data as T; };
  const load = async (silent = false) => { if (!silent) setLoading(true); setError(""); try { const params = new URLSearchParams(); if (search && ["Products", "Customers", "Orders", "Discounts"].includes(section)) { params.set("search", ["Products", "Discounts"].includes(section) && language === "fa" ? productSearchSource(search) : search); if (["Products", "Discounts"].includes(section) && language === "fa") { const aliases = productSearchAliases(search); if (aliases.length) params.set("searchNames", aliases.join("|")); } } if (["Products", "Customers", "Orders"].includes(section)) params.set("page", String(page)); if (["Products", "Customers", "Orders"].includes(section)) params.set("limit", String(tablePageSize)); if (["Products", "Discounts"].includes(section) && selectedAudience) params.set("audienceCategoryId", selectedAudience); if (["Products", "Discounts"].includes(section) && selectedProductType) params.set("productCategoryId", selectedProductType); const query = params.size ? `?${params}` : ""; const data = await request<{ items?: AdminItem[]; sections?: AdminItem[]; pagination?: PaginationMeta; } | AdminItem[]>(`${endpoint}${query}`); const loadedItems = Array.isArray(data) ? data : section === "Homepage" ? data.sections ?? [] : data.items ?? []; if (section === "Products") loadedItems.forEach((product) => { registerProductNameFa(product.name, product.nameFa); registerTextFa(product.description, product.descriptionFa); }); setItems(loadedItems); if (!Array.isArray(data) && data.pagination) setPagination(data.pagination); if (["Products", "Discounts"].includes(section) && !categories.length) setCategories(await request<Array<{ id: string; name: string; }>>("/categories")); } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not load data."); } finally { if (!silent) setLoading(false); } };
  // Data is intentionally reloaded when the selected resource section changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const previous = previousLoadContext.current;
    const pageOnlyChange = previous.section === section && previous.selectedAudience === selectedAudience && previous.selectedProductType === selectedProductType;
    previousLoadContext.current = { section, selectedAudience, selectedProductType };
    const timer = window.setTimeout(() => void load(pageOnlyChange && items.length > 0), 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section, selectedAudience, selectedProductType, page, tablePageSize]);
  useEffect(() => {
    if (!["Products", "Discounts", "Orders"].includes(section) || previousProductSearch.current === search) return;
    previousProductSearch.current = search;
    const timer = window.setTimeout(() => {
      if (page !== 1) setPage(1);
      else void load(true);
    }, 350);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, section]);
  // Polling intentionally reuses the current section query without restarting the interval for transient render changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (section !== "Customers") return; const timer = window.setInterval(() => void load(true), 30000); return () => window.clearInterval(timer); }, [section, search, page, tablePageSize]);
  useEffect(() => { if (!error) return; const timer = window.setTimeout(() => setError(""), 4000); return () => window.clearTimeout(timer); }, [error]);
  useEffect(() => { if (!success) return; const timer = window.setTimeout(() => setSuccess(""), 4000); return () => window.clearTimeout(timer); }, [success]);
  useEffect(() => {
    if (loading || !["Products", "Customers", "Orders"].includes(section) || (pagination.pages <= 1 && !["Customers", "Orders"].includes(section))) return;
    const table = document.querySelector<HTMLElement>(".admin-resource-page .admin-resource-table");
    if (!table) return;
    const pageCount = Math.max(1, pagination.pages);
    const nav = document.createElement("nav");
    nav.className = "admin-pagination";
    nav.setAttribute("aria-label", language === "fa" ? "صفحه‌بندی نتایج" : "Results pagination");
    const summary = document.createElement("span");
    summary.textContent = language === "fa"
      ? `مجموعاً ${pagination.total.toLocaleString("fa-IR")} ${section === "Customers" ? "مشتری" : section === "Orders" ? "سفارش" : "محصول"} │ صفحه ${pagination.page.toLocaleString("fa-IR")} از ${Math.max(1, pagination.pages).toLocaleString("fa-IR")}`
      : `${pagination.total.toLocaleString()} ${section === "Customers" ? "customers" : section === "Orders" ? "orders" : "products"} · Page ${pagination.page} of ${Math.max(1, pagination.pages)}`;
    const actions = document.createElement("div");
    actions.className = "admin-pagination-pages";
    const previous = document.createElement("button");
    previous.type = "button"; previous.className = "admin-pagination-arrow"; previous.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 6-6 6 6 6"/></svg>'; previous.disabled = pagination.page <= 1;
    previous.setAttribute("aria-label", language === "fa" ? "صفحه قبل" : "Previous page");
    previous.addEventListener("click", () => setPage((current) => Math.max(1, current - 1)));
    actions.append(previous);
    const firstVisiblePage = Math.max(1, Math.min(pagination.page - 1, pageCount - 2));
    Array.from({ length: Math.min(3, pageCount) }, (_, index) => firstVisiblePage + index).forEach((pageNumber) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = pageNumber.toLocaleString(language === "fa" ? "fa-IR" : "en-US");
      button.setAttribute("aria-label", language === "fa" ? `رفتن به صفحه ${pageNumber.toLocaleString("fa-IR")}` : `Go to page ${pageNumber}`);
      if (pageNumber === pagination.page) { button.className = "active"; button.setAttribute("aria-current", "page"); }
      button.addEventListener("click", () => setPage(pageNumber));
      actions.append(button);
    });
    const next = document.createElement("button");
    next.type = "button"; next.className = "admin-pagination-arrow"; next.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 6 6 6-6 6"/></svg>'; next.disabled = pagination.page >= pageCount;
    next.setAttribute("aria-label", language === "fa" ? "صفحه بعد" : "Next page");
    next.addEventListener("click", () => setPage((current) => Math.min(pageCount, current + 1)));
    actions.append(next);
    nav.append(summary, actions);
    table.append(nav);
    return () => nav.remove();
  }, [language, loading, pagination, section]);
  useEffect(() => {
    const feedbackItems = [
      { selector: ".admin-feedback.error", dismiss: () => setError(""), role: "alert" },
      { selector: ".admin-feedback.success", dismiss: () => setSuccess(""), role: "status" },
    ];
    const buttons = feedbackItems.flatMap(({ selector, dismiss, role }) => {
      const feedback = document.querySelector<HTMLElement>(`.admin-resource-page ${selector}`);
      if (!feedback) return [];
      feedback.classList.add("admin-dismissible-feedback");
      feedback.setAttribute("role", role);
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = "×";
      button.setAttribute("aria-label", language === "fa" ? "بستن پیام" : "Dismiss message");
      button.addEventListener("click", dismiss);
      feedback.append(button);
      return [{ feedback, button, dismiss }];
    });
    return () => buttons.forEach(({ feedback, button, dismiss }) => { button.removeEventListener("click", dismiss); button.remove(); feedback.classList.remove("admin-dismissible-feedback"); });
  }, [error, success, language]);
  const mutate = async (path: string, options: RequestInit, message: string, imageSync?: ProductImageSync) => { if (submittingRef.current) return; submittingRef.current = true; setSubmitting(true); setError(""); setSuccess(""); try { if (path === "/products" && typeof options.body === "string") { const imageUrl = document.querySelector<HTMLInputElement>('.admin-product-create-modal input[name="imageUrl"]')?.value.trim(); if (imageUrl) options = { ...options, body: JSON.stringify({ ...JSON.parse(options.body), imageUrl }) }; } await request<unknown>(path, options); if (imageSync) { const { productId, imageUrl, imageRemoved, previous } = imageSync; if (imageRemoved && previous?.id) await request<unknown>(`/images/${previous.id}`, { method: "DELETE" }); else if (imageUrl && imageUrl !== (previous?.url ?? "")) { if (previous?.id) await request<unknown>(`/images/${previous.id}`, { method: "PATCH", body: JSON.stringify({ url: imageUrl }) }); else await request<unknown>(`/products/${productId}/images`, { method: "POST", body: JSON.stringify({ url: imageUrl, position: 0 }) }); } } if (message !== "Homepage section status updated.") setSuccess(message); setShowCreate(false); setEditingProduct(null); await load(true); } catch (reason) { setError(reason instanceof Error ? reason.message : "Action failed."); } finally { submittingRef.current = false; setSubmitting(false); } };
  const changeOrderStatus = async (order: AdminItem, status: string) => {
    const previousStatus = order.status;
    setError(""); setSuccess("");
    setItems((current) => current.map((item) => item.id === order.id ? { ...item, status } : item));
    try {
      await request(`/orders/${order.id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
      localStorage.setItem("madar-orders-updated", String(Date.now()));
      setSuccess(language === "fa" ? "وضعیت سفارش با موفقیت تغییر کرد." : "Order status updated.");
    } catch (reason) {
      setItems((current) => current.map((item) => item.id === order.id ? { ...item, status: previousStatus } : item));
      setError(reason instanceof Error ? reason.message : "Action failed.");
    }
  };
  const deleteOrder = async (order: AdminItem) => {
    await request(`/orders/${encodeURIComponent(order.id)}`, { method: "DELETE" });
    localStorage.setItem("madar-orders-updated", String(Date.now()));
    setItems((current) => current.filter((item) => item.id !== order.id));
    setSuccess(language === "fa" ? "سفارش با موفقیت حذف شد." : "Order deleted successfully.");
    if (items.length === 1 && page > 1) setPage((current) => current - 1);
    else await load(true);
  };
  useEffect(() => {
    if (section !== "Orders" || loading) return;
    const selects = Array.from(document.querySelectorAll<HTMLSelectElement>(".admin-resource-table tbody select"));
    const table = document.querySelector<HTMLTableElement>(".admin-resource-table table");
    const productHeading = document.createElement("th");
    productHeading.textContent = language === "fa" ? "محصولات" : "PRODUCTS";
    table?.querySelector("thead th:nth-child(2)")?.after(productHeading);
    const productCells = Array.from(table?.querySelectorAll("tbody tr") ?? []).map((row, index) => {
      const cell = document.createElement("td"); cell.className = "admin-order-products";
      const orderItems = items[index]?.items ?? [];
      if (orderItems.length) {
        const button = document.createElement("button"); button.type = "button"; button.className = "admin-order-products-button";
        const buttonLabel = document.createElement("span"); buttonLabel.textContent = language === "fa" ? "مشاهده محصولات" : "View products";
        const buttonCount = document.createElement("b"); buttonCount.textContent = orderItems.length.toLocaleString(language === "fa" ? "fa-IR" : "en-US");
        button.append(buttonLabel, buttonCount);
        button.onclick = () => {
          const overlay = document.createElement("div"); overlay.className = "admin-delete-confirm-overlay admin-order-products-overlay";
          const dialog = document.createElement("div"); dialog.className = "admin-order-products-dialog"; dialog.setAttribute("role", "dialog"); dialog.setAttribute("aria-modal", "true");
          const header = document.createElement("header"); const heading = document.createElement("div");
          const eyebrow = document.createElement("small"); eyebrow.textContent = normalizeOrderCode(items[index]?.number ?? ""); eyebrow.className = "order-code"; eyebrow.setAttribute("data-order-code", ""); eyebrow.setAttribute("data-no-translate", ""); eyebrow.dir = "ltr"; eyebrow.lang = "en";
          const title = document.createElement("h2"); title.textContent = language === "fa" ? "محصولات سفارش" : "Order products";
          const close = document.createElement("button"); close.type = "button"; close.className = "admin-order-products-close"; close.textContent = "×"; close.setAttribute("aria-label", language === "fa" ? "بستن" : "Close");
          const closeDialog = () => overlay.remove(); close.onclick = closeDialog; overlay.onclick = (event) => { if (event.target === overlay) closeDialog(); };
          heading.append(title, eyebrow); header.append(heading, close);
          const list = document.createElement("ul");
          orderItems.forEach((item) => { const listItem = document.createElement("li"); const name = document.createElement("strong"); name.textContent = item.productName; const quantity = document.createElement("span"); quantity.textContent = language === "fa" ? `${item.quantity.toLocaleString("fa-IR")} عدد` : `Qty: ${item.quantity}`; listItem.append(name, quantity); list.append(listItem); });
          dialog.append(header, list); overlay.append(dialog); document.body.append(overlay); close.focus();
        };
        cell.append(button);
      } else cell.textContent = "—";
      row.querySelector("td:nth-child(2)")?.after(cell);
      return cell;
    });
    const orderDateLabels = Array.from(document.querySelectorAll<HTMLElement>(".admin-resource-table tbody tr td:first-child small"));
    orderDateLabels.forEach((label, index) => {
      const placedAt = items[index]?.placedAt;
      if (placedAt) label.textContent = new Date(placedAt).toLocaleDateString(language === "fa" ? "fa-IR-u-ca-persian" : "en-US");
    });
    const totalCells = Array.from(document.querySelectorAll<HTMLElement>(".admin-resource-table tbody tr td:nth-child(4)"));
    if (language === "fa") totalCells.forEach((cell, index) => {
      const order = items[index];
      const total = Number(order?.grandTotal ?? 0) * (order?.currency === "IRT" ? 1 : 100000);
      cell.textContent = `${total.toLocaleString("fa-IR")} تومان`;
    });
    const handlers = selects.map((select, index) => {
      Array.from(select.options).forEach((option, optionIndex) => {
        const status = statusOptions[optionIndex];
        if (status) option.value = status;
      });
      if (items[index]?.status) select.value = items[index].status!;
      select.classList.add("admin-order-status-native");
      const trigger = document.createElement("button"); trigger.type = "button"; trigger.className = "admin-order-status-custom"; trigger.dataset.status = items[index]?.status ?? "PENDING";
      const label = document.createElement("span"); label.textContent = language === "fa" ? translateFa(items[index]?.status ?? "PENDING") : (items[index]?.status ?? "PENDING");
      const arrow = document.createElement("i"); trigger.append(label, arrow); select.after(trigger);
      let menu: HTMLDivElement | null = null;
      const handleOutside = (event: MouseEvent) => { if (menu && !menu.contains(event.target as Node) && !trigger.contains(event.target as Node)) closeMenu(); };
      const closeMenu = () => { menu?.remove(); menu = null; trigger.classList.remove("open"); document.removeEventListener("mousedown", handleOutside); };
      trigger.onclick = () => {
        if (menu) { closeMenu(); return; }
        document.querySelectorAll(".admin-order-status-floating").forEach((item) => item.remove());
        const rect = trigger.getBoundingClientRect(); menu = document.createElement("div"); menu.className = "admin-order-status-floating";
        menu.style.width = `${rect.width}px`;
        statusOptions.forEach((status) => { const option = document.createElement("button"); option.type = "button"; option.dataset.status = status; option.textContent = language === "fa" ? translateFa(status) : status; if (status === items[index]?.status) option.className = "active"; option.onclick = () => { label.textContent = option.textContent; trigger.dataset.status = status; closeMenu(); const order = items[index]; if (order) void changeOrderStatus(order, status); }; menu!.append(option); });
        document.body.append(menu);
        const menuHeight = menu.offsetHeight;
        const gap = 6;
        const viewportPadding = 8;
        const opensUpward = window.innerHeight - rect.bottom < menuHeight + gap && rect.top >= menuHeight + gap;
        menu.style.top = `${Math.max(viewportPadding, opensUpward ? rect.top - menuHeight - gap : Math.min(rect.bottom + gap, window.innerHeight - menuHeight - viewportPadding))}px`;
        menu.style.left = `${Math.max(viewportPadding, Math.min(rect.left, window.innerWidth - rect.width - viewportPadding))}px`;
        menu.classList.toggle("opens-upward", opensUpward);
        trigger.classList.add("open"); document.addEventListener("mousedown", handleOutside);
      };
      const handler = (event: Event) => {
        event.stopImmediatePropagation();
        const order = items[index];
        const status = statusOptions[select.selectedIndex];
        if (order && status) void changeOrderStatus(order, status);
      };
      select.addEventListener("change", handler, true);
      return { select, handler, trigger, closeMenu };
    });
    const restoreColumns = balanceOrderColumns(table);
    return () => { restoreColumns(); handlers.forEach(({ select, handler, trigger, closeMenu }) => { select.removeEventListener("change", handler, true); select.classList.remove("admin-order-status-native"); closeMenu(); trigger.remove(); }); productHeading.remove(); productCells.forEach((cell) => cell.remove()); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section, items, loading, language]);
  const confirmProductArchive = (product: AdminItem) => new Promise<boolean>((resolve) => {
    const restoring = product.status === "ARCHIVED";
    const overlay = document.createElement("div"); overlay.className = "admin-delete-confirm-overlay";
    const dialog = document.createElement("div"); dialog.className = `admin-delete-confirm ${restoring ? "admin-restore-confirm" : "admin-archive-confirm"}`; dialog.setAttribute("role", "alertdialog"); dialog.setAttribute("aria-modal", "true");
    const icon = document.createElement("span"); icon.className = "admin-delete-confirm-icon";
    const title = document.createElement("h2"); title.textContent = language === "fa" ? (restoring ? "فعال‌کردن محصول" : "بایگانی محصول") : (restoring ? "Activate product" : "Archive product");
    const description = document.createElement("p"); description.textContent = language === "fa" ? (restoring ? `آیا محصول «${productDisplayName(product, language)}» دوباره فعال شود؟\nاین محصول در فهرست فعال فروشگاه قرار می‌گیرد.` : `آیا محصول «${productDisplayName(product, language)}» بایگانی شود؟\nاین محصول از فهرست فعال فروشگاه خارج خواهد شد.`) : (restoring ? `Activate “${product.name ?? ""}” again?\nIt will return to the active storefront catalog.` : `Archive “${product.name ?? ""}”?\nIt will be removed from the active storefront catalog.`);
    const actions = document.createElement("div");
    const cancel = document.createElement("button"); cancel.type = "button"; cancel.textContent = language === "fa" ? "انصراف" : "Cancel";
    const confirm = document.createElement("button"); confirm.type = "button"; confirm.className = restoring ? "primary" : "danger"; confirm.textContent = language === "fa" ? (restoring ? "فعال‌کردن محصول" : "بایگانی محصول") : (restoring ? "Activate product" : "Archive product");
    const close = (result: boolean) => { overlay.remove(); resolve(result); };
    cancel.addEventListener("click", () => close(false)); confirm.addEventListener("click", () => close(true)); overlay.addEventListener("click", (event) => { if (event.target === overlay) close(false); });
    actions.append(cancel, confirm); dialog.append(icon, title, description, actions); overlay.append(dialog); document.body.append(overlay); cancel.focus();
  });
  useEffect(() => {
    if (section !== "Customers" || loading) return;
    const table = document.querySelector(".admin-resource-table table");
    const heading = table?.querySelector("thead tr");
    if (!table || !heading) return;
    table.classList.add("customer-management-table");
    const actionHeading = document.createElement("th");
    actionHeading.textContent = "ACTIONS";
    heading.append(actionHeading);
    const cells: HTMLTableCellElement[] = [];
    table.querySelectorAll("tbody tr").forEach((row, index) => {
      const customer = items[index];
      if (!customer) return;
      const cell = document.createElement("td");
      cell.className = "admin-customer-actions";
      const editButton = document.createElement("button");
      editButton.type = "button"; editButton.className = "admin-customer-edit"; editButton.setAttribute("aria-label", language === "fa" ? "ویرایش مشتری" : "Edit customer"); editButton.title = language === "fa" ? "ویرایش مشتری" : "Edit customer";
      editButton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/></svg>';
      const button = document.createElement("button");
      button.type = "button"; button.className = "admin-danger-button admin-delete-icon"; button.setAttribute("aria-label", language === "fa" ? "حذف مشتری" : "Delete customer"); button.title = language === "fa" ? "حذف مشتری" : "Delete customer";
      const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      icon.setAttribute("viewBox", "0 0 24 24"); icon.setAttribute("aria-hidden", "true");
      const lid = document.createElementNS("http://www.w3.org/2000/svg", "path"); lid.setAttribute("d", "M4 7h16M9 7V4h6v3");
      const bin = document.createElementNS("http://www.w3.org/2000/svg", "path"); bin.setAttribute("d", "M7 7l1 13h8l1-13M10 11v5M14 11v5");
      icon.append(lid, bin); button.append(icon);
      editButton.onclick = () => {
        const persian = document.body.classList.contains("admin-fa");
        const overlay = document.createElement("div");
        overlay.className = "admin-email-modal-overlay admin-customer-edit-overlay";
        const form = document.createElement("form");
        form.className = "admin-account-edit-modal admin-customer-edit-modal";
        const title = document.createElement("h2");
        title.textContent = persian ? "ویرایش اطلاعات مشتری" : "Edit customer";
        const fields = [
          { name: "firstName", type: "text", label: persian ? "نام (انگلیسی)" : "First name (English)", value: customer.firstName ?? "" },
          { name: "lastName", type: "text", label: persian ? "نام خانوادگی (انگلیسی)" : "Last name (English)", value: customer.lastName ?? "" },
          { name: "firstNameFa", type: "text", label: persian ? "نام (فارسی)" : "First name (Persian)", value: customer.firstNameFa ?? "" },
          { name: "lastNameFa", type: "text", label: persian ? "نام خانوادگی (فارسی)" : "Last name (Persian)", value: customer.lastNameFa ?? "" },
          { name: "email", type: "email", label: persian ? "ایمیل" : "Email", value: customer.email ?? "" },
        ];
        const labels = fields.map((field) => {
          const label = document.createElement("label"); label.textContent = field.label;
          const input = document.createElement("input"); input.name = field.name; input.type = field.type; input.value = field.value; input.required = true; input.dir = field.name === "firstNameFa" || field.name === "lastNameFa" ? "rtl" : "ltr"; if (field.name === "firstName" || field.name === "lastName") input.lang = "en"; if (field.name === "firstNameFa" || field.name === "lastNameFa") input.lang = "fa"; input.maxLength = field.name === "email" ? 254 : 60;
          label.append(input); return label;
        });
        const actions = document.createElement("div");
        const cancel = document.createElement("button"); cancel.type = "button"; cancel.textContent = persian ? "انصراف" : "Cancel";
        const save = document.createElement("button"); save.type = "submit"; save.className = "primary"; save.textContent = persian ? "ذخیره تغییرات" : "Save changes";
        const close = () => overlay.remove();
        cancel.addEventListener("click", close);
        overlay.addEventListener("click", (event) => { if (event.target === overlay) close(); });
        form.addEventListener("submit", async (event) => {
          event.preventDefault(); save.disabled = true; cancel.disabled = true;
          const data = new FormData(form);
          try {
            const updated = await request<AdminItem>(`/customers/${customer.id}`, { method: "PATCH", body: JSON.stringify({ firstName: data.get("firstName"), lastName: data.get("lastName"), firstNameFa: data.get("firstNameFa"), lastNameFa: data.get("lastNameFa"), email: data.get("email") }) });
            setItems((current) => current.map((item) => item.id === customer.id ? { ...item, ...updated } : item));
            setSuccess(persian ? "اطلاعات مشتری با موفقیت ویرایش شد." : "Customer updated successfully."); close();
          } catch (reason) { setError(reason instanceof Error ? reason.message : "Action failed."); close(); }
        });
        actions.append(cancel, save); form.append(title, ...labels, actions); overlay.append(form); document.body.append(overlay);
        form.querySelector<HTMLInputElement>("input")?.focus();
      };
      button.onclick = async () => {
        const persian = document.body.classList.contains("admin-fa");
        const name = adminDisplayName({ firstName: customer.firstName ?? "", lastName: customer.lastName ?? "", firstNameFa: customer.firstNameFa, lastNameFa: customer.lastNameFa }, persian ? "fa" : "en").trim();
        const confirmed = await new Promise<boolean>((resolve) => {
          const overlay = document.createElement("div");
          overlay.className = "admin-delete-confirm-overlay";
          const dialog = document.createElement("div");
          dialog.className = "admin-delete-confirm";
          dialog.setAttribute("role", "alertdialog");
          dialog.setAttribute("aria-modal", "true");
          const icon = document.createElement("span");
          icon.className = "admin-delete-confirm-icon";
          const title = document.createElement("h2");
          title.textContent = persian ? "حذف مشتری" : "Delete customer";
          const description = document.createElement("p");
          description.textContent = persian ? `آیا از حذف مشتری «${name}» مطمئن هستید؟\nاین عملیات قابل بازگشت نیست.` : `Delete customer “${name}”?\nThis action cannot be undone.`;
          const actions = document.createElement("div");
          const cancel = document.createElement("button");
          cancel.type = "button";
          cancel.textContent = persian ? "انصراف" : "Cancel";
          const confirmDelete = document.createElement("button");
          confirmDelete.type = "button";
          confirmDelete.className = "danger";
          confirmDelete.textContent = persian ? "حذف مشتری" : "Delete customer";
          const close = (result: boolean) => { overlay.remove(); resolve(result); };
          cancel.addEventListener("click", () => close(false));
          confirmDelete.addEventListener("click", () => close(true));
          overlay.addEventListener("click", (event) => { if (event.target === overlay) close(false); });
          actions.append(cancel, confirmDelete);
          dialog.append(icon, title, description, actions);
          overlay.append(dialog);
          document.body.append(overlay);
          cancel.focus();
        });
        if (!confirmed) return;
        setError(""); setSuccess("");
        try { await request<unknown>(`/customers/${customer.id}`, { method: "DELETE" }); setSuccess(persian ? "مشتری با موفقیت حذف شد." : "Customer deleted successfully."); setItems((current) => current.filter((item) => item.id !== customer.id)); }
        catch (reason) { setError(reason instanceof Error ? reason.message : "Action failed."); }
      };
      cell.append(editButton, button); row.append(cell); cells.push(cell);
    });
    return () => { table.classList.remove("customer-management-table"); actionHeading.remove(); cells.forEach((cell) => cell.remove()); document.querySelector(".admin-customer-edit-overlay")?.remove(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section, items, loading]);
  useEffect(() => {
    document.body.classList.toggle("admin-homepage-resource", section === "Homepage");
    document.body.classList.toggle("admin-categories-resource", section === "Categories");
    document.body.classList.toggle("admin-products-resource", section === "Products");
    document.body.classList.toggle("admin-orders-resource", section === "Orders");
    document.body.classList.toggle("admin-customers-resource", section === "Customers");
    document.body.classList.toggle("admin-discounts-resource", section === "Discounts");
    return () => {
      document.body.classList.remove("admin-homepage-resource");
      document.body.classList.remove("admin-categories-resource");
      document.body.classList.remove("admin-products-resource");
      document.body.classList.remove("admin-orders-resource");
      document.body.classList.remove("admin-customers-resource");
      document.body.classList.remove("admin-discounts-resource");
    };
  }, [section]);
  useEffect(() => {
    if (section !== "Discounts") return;
    void request<{ items?: AdminItem[] }>("/products?limit=100").then((data) => setDiscountProducts(data.items ?? [])).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section]);
  const editProductDiscount = (item: AdminItem) => {
    const overlay = document.createElement("div"); overlay.className = "admin-email-modal-overlay admin-customer-edit-overlay";
    const form = document.createElement("form"); form.className = "admin-account-edit-modal admin-customer-edit-modal";
    const title = document.createElement("h2"); title.textContent = language === "fa" ? "ویرایش تخفیف محصول" : "Edit product discount";
    const label = document.createElement("label"); label.textContent = language === "fa" ? "درصد تخفیف" : "Discount percentage";
    const input = document.createElement("input"); input.name = "percentage"; input.type = "number"; input.min = "1"; input.max = "99"; input.value = String(Number(item.value)); input.required = true;
    const actions = document.createElement("div");
    const cancel = document.createElement("button"); cancel.type = "button"; cancel.textContent = language === "fa" ? "انصراف" : "Cancel";
    const save = document.createElement("button"); save.type = "submit"; save.className = "primary"; save.textContent = language === "fa" ? "ذخیره تغییرات" : "Save changes";
    const close = () => overlay.remove(); cancel.onclick = close; overlay.onclick = (event) => { if (event.target === overlay) close(); };
    form.onsubmit = async (event) => { event.preventDefault(); save.disabled = true; cancel.disabled = true; try { await request(`/discounts/${item.id}`, { method: "PATCH", body: JSON.stringify({ percentage: Number(input.value) }) }); setSuccess(language === "fa" ? "درصد تخفیف و قیمت نهایی به‌روزرسانی شد." : "Discount and final price updated."); close(); await load(true); } catch (reason) { setError(reason instanceof Error ? reason.message : "Action failed."); close(); } };
    label.append(input); actions.append(cancel, save); form.append(title, label, actions); overlay.append(form); document.body.append(overlay); input.focus(); input.select();
  };
  const deleteProductDiscount = (item: AdminItem) => {
    const overlay = document.createElement("div"); overlay.className = "admin-delete-confirm-overlay";
    const dialog = document.createElement("div"); dialog.className = "admin-delete-confirm"; dialog.setAttribute("role", "alertdialog"); dialog.setAttribute("aria-modal", "true");
    const icon = document.createElement("span"); icon.className = "admin-delete-confirm-icon";
    const title = document.createElement("h2"); title.textContent = language === "fa" ? "حذف تخفیف" : "Delete discount";
    const description = document.createElement("p"); description.textContent = language === "fa" ? `آیا از حذف تخفیف محصول «${translateFa(item.name ?? "")}» مطمئن هستید؟` : `Remove the discount from “${item.name ?? ""}”?`;
    const actions = document.createElement("div"); const cancel = document.createElement("button"); cancel.type = "button"; cancel.textContent = language === "fa" ? "انصراف" : "Cancel";
    const confirm = document.createElement("button"); confirm.type = "button"; confirm.className = "danger"; confirm.textContent = language === "fa" ? "حذف تخفیف" : "Delete discount";
    const close = () => overlay.remove(); cancel.onclick = close; overlay.onclick = (event) => { if (event.target === overlay) close(); };
    confirm.onclick = async () => { confirm.disabled = true; cancel.disabled = true; try { await request(`/discounts/${item.id}`, { method: "PATCH", body: JSON.stringify({ isActive: false }) }); setSuccess(language === "fa" ? "تخفیف حذف شد." : "Discount removed."); close(); await load(true); } catch (reason) { setError(reason instanceof Error ? reason.message : "Action failed."); close(); } };
    actions.append(cancel, confirm); dialog.append(icon, title, description, actions); overlay.append(dialog); document.body.append(overlay); cancel.focus();
  };
  const statusOptions = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];
  if (section === "Homepage") return <LegacyHomepageManager token={token} onUnauthorized={onUnauthorized} language={language} />;
  const discountPageCount = Math.max(1, Math.ceil(items.length / tablePageSize));
  const discountPage = Math.min(page, discountPageCount);
  if (section === "Discounts") return (
    <section className="admin-resource-page">
      <header><div><p>MANAGEMENT</p><h1>{language === "fa" ? "تخفیف‌ها" : "Discounts"}</h1><span>{language === "fa" ? "تخفیف‌های فعال روی قیمت محصولات" : "Active product price discounts."}</span></div>
      <div className="admin-discount-toolbar">
        <div className="admin-product-filters"><AdminFilterDropdown value={selectedAudience} placeholder={language === "fa" ? "همه گروه‌ها" : "All groups"} onChange={setSelectedAudience} options={categories.filter((category) => ["Men", "Women", "Children"].includes(category.name)).map((category) => ({ value: category.id, label: language === "fa" ? ({ Men: "مردانه", Women: "زنانه", Children: "کودک" }[category.name] ?? category.name) : category.name }))} /><AdminFilterDropdown value={selectedProductType} placeholder={language === "fa" ? "همه محصولات" : "All products"} onChange={setSelectedProductType} options={categories.filter((category) => !["Men", "Women", "Children"].includes(category.name)).map((category) => ({ value: category.id, label: language === "fa" ? ({ Clothing: "لباس", Bags: "کیف", Shoes: "کفش", Watches: "ساعت", Accessories: "اکسسوری" }[category.name] ?? category.name) : category.name }))} /></div>
        <form onSubmit={(event) => { event.preventDefault(); void load(); }}><button type="submit" aria-label={language === "fa" ? "جستجو" : "Search"}><Icon name="search" /></button><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={language === "fa" ? "جستجوی محصولات…" : "Search products…"} /></form>
        <button className="primary" type="button" onClick={() => setShowCreate((value) => !value)}>{language === "fa" ? "+ افزودن محصول" : "+ Add product"}</button>
      </div></header>
      {showCreate && <form className="admin-create-form admin-product-create-modal admin-discount-create-modal" onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); void mutate("/discounts", { method: "POST", body: JSON.stringify({ productId: form.get("productId"), percentage: Number(form.get("percentage")) }) }, language === "fa" ? "تخفیف محصول اضافه شد." : "Product discount added."); }}>
        <div className="admin-product-modal-heading"><div><h2>{language === "fa" ? "افزودن محصول به تخفیف‌ها" : "Add product discount"}</h2><p>{language === "fa" ? "محصول و درصد تخفیف موردنظر را انتخاب کنید" : "Choose a product and its discount percentage."}</p></div><button type="button" className="admin-product-modal-close" onClick={() => setShowCreate(false)} aria-label={language === "fa" ? "بستن" : "Close"}>×</button></div>
        <div className="admin-product-modal-grid"><label><span>{language === "fa" ? "محصول" : "Product"}</span><AdminProductFormDropdown name="productId" placeholder={language === "fa" ? "انتخاب محصول" : "Choose product"} searchable searchPlaceholder={language === "fa" ? "جستجوی محصول…" : "Search products…"} options={discountProducts.filter((product) => !items.some((item) => item.name === product.name)).map((product) => ({ value: product.id, label: productDisplayName(product, language) }))} /></label><label><span>{language === "fa" ? "درصد تخفیف" : "Discount percentage"}</span><div className="admin-number-field"><input name="percentage" type="number" min="1" max="99" required placeholder="0" /><small>٪</small></div></label></div>
        <div className="admin-product-modal-actions"><button type="button" onClick={() => setShowCreate(false)}>{language === "fa" ? "انصراف" : "Cancel"}</button><button className="primary" type="submit">{language === "fa" ? "افزودن محصول" : "Add product"}</button></div>
      </form>}
      {error && <div className="admin-feedback error">{error}</div>}
      {success && <div className="admin-feedback success">{success}</div>}
      {loading ? <div className="admin-resource-loading">{language === "fa" ? "در حال دریافت تخفیف‌ها…" : "Loading discounts…"}</div> : (
        <div className="admin-resource-table">
          <table>
            <thead><tr><th>{language === "fa" ? "محصول" : "PRODUCT"}</th><th>{language === "fa" ? "قیمت" : "PRICE"}</th><th>{language === "fa" ? "درصد تخفیف" : "DISCOUNT"}</th><th>{language === "fa" ? "قیمت نهایی" : "FINAL PRICE"}</th><th>{language === "fa" ? "فعالیت" : "ACTIONS"}</th></tr></thead>
            <tbody>{items.slice((discountPage - 1) * tablePageSize, discountPage * tablePageSize).map((item) => <tr key={item.id}>
              <td><strong>{item.name}</strong></td>
              <td>{language === "fa" ? `${(Number(item.originalPrice) * 100000).toLocaleString("fa-IR")} تومان` : `$${Number(item.originalPrice).toFixed(2)}`}</td>
              <td>{language === "fa" ? `${Number(item.value).toLocaleString("fa-IR")}٪` : `${Number(item.value)}%`}</td>
              <td>{language === "fa" ? `${(Number(item.salePrice) * 100000).toLocaleString("fa-IR")} تومان` : `$${Number(item.salePrice).toFixed(2)}`}</td>
              <td className="admin-discount-actions"><button className="admin-customer-edit" type="button" aria-label={language === "fa" ? "ویرایش درصد تخفیف" : "Edit discount"} title={language === "fa" ? "ویرایش" : "Edit"} onClick={() => editProductDiscount(item)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4l11-11a2.8 2.8 0 0 0-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/></svg></button><button className="admin-delete-icon admin-danger-button" type="button" aria-label={language === "fa" ? "حذف تخفیف" : "Delete discount"} title={language === "fa" ? "حذف" : "Delete"} onClick={() => deleteProductDiscount(item)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5"/></svg></button></td>
            </tr>)}</tbody>
          </table>
          {!items.length && <p className="admin-empty-state" dir={language === "fa" ? "rtl" : "ltr"}>{language === "fa" ? "هیچ محصول تخفیف‌داری پیدا نشد" : "No discounted products found"}</p>}
          {items.length > 0 && <nav className="admin-pagination admin-settings-pagination"><span>{language === "fa" ? `مجموعاً ${items.length.toLocaleString("fa-IR")} محصول │ صفحه ${discountPage.toLocaleString("fa-IR")} از ${discountPageCount.toLocaleString("fa-IR")}` : `${items.length.toLocaleString()} products · Page ${discountPage} of ${discountPageCount}`}</span><div className="admin-pagination-pages"><button type="button" className="admin-pagination-arrow" disabled={discountPage <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))} aria-label={language === "fa" ? "صفحه قبل" : "Previous page"}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 6-6 6 6 6" /></svg></button>{Array.from({ length: Math.min(3, discountPageCount) }, (_, index) => Math.max(1, Math.min(discountPage - 1, discountPageCount - 2)) + index).map((pageNumber) => <button type="button" className={pageNumber === discountPage ? "active" : ""} aria-current={pageNumber === discountPage ? "page" : undefined} onClick={() => setPage(pageNumber)} key={pageNumber}>{language === "fa" ? pageNumber.toLocaleString("fa-IR") : pageNumber}</button>)}<button type="button" className="admin-pagination-arrow" disabled={discountPage >= discountPageCount} onClick={() => setPage((current) => Math.min(discountPageCount, current + 1))} aria-label={language === "fa" ? "صفحه بعد" : "Next page"}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 6 6 6-6 6" /></svg></button></div></nav>}
        </div>
      )}
    </section>
  );
  return <section className="admin-resource-page"><header><div><p>MANAGEMENT</p><h1>{section}</h1><span>Manage live store data connected to PostgreSQL.</span></div><div>{section === "Products" && <div className="admin-product-filters"><AdminFilterDropdown value={selectedAudience} placeholder={language === "fa" ? "همه گروه‌ها" : "All audiences"} onChange={setSelectedAudience} options={categories.filter((category) => ["Men", "Women", "Children"].includes(category.name)).map((category) => ({ value: category.id, label: language === "fa" ? ({ Men: "مردانه", Women: "زنانه", Children: "کودک" }[category.name] ?? category.name) : category.name }))} /><AdminFilterDropdown value={selectedProductType} placeholder={language === "fa" ? "همه محصولات" : "All product types"} onChange={setSelectedProductType} options={categories.filter((category) => !["Men", "Women", "Children"].includes(category.name)).map((category) => ({ value: category.id, label: language === "fa" ? ({ Clothing: "لباس", Bags: "کیف", Shoes: "کفش", Watches: "ساعت", Accessories: "اکسسوری" }[category.name] ?? category.name) : category.name }))} /></div>}{["Products", "Customers", "Orders"].includes(section) && <form onSubmit={(event) => { event.preventDefault(); if (page !== 1) setPage(1); else void load(); }}><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={language === "fa" ? (section === "Orders" ? "جست‌وجوی سفارش‌ها…" : `جست‌وجوی ${section === "Customers" ? "مشتریان" : "محصولات"}…`) : `Search ${section.toLowerCase()}…`} /><button aria-label={language === "fa" ? "جست‌وجو" : "Search"}>Search</button></form>}{["Products", "Discounts"].includes(section) && <button className="primary" onClick={() => { setError(""); setShowCreate((value) => !value); }}>{language === "fa" ? `+ افزودن ${{ Products: "محصول", Categories: "دسته‌بندی", Discounts: "تخفیف" }[section] ?? ""}` : `+ Add ${section.slice(0, -1)}`}</button>}</div></header>{error && !((showCreate || editingProduct) && section === "Products") && <div className="admin-feedback error">{error}</div>}{success && <div className="admin-feedback success">{success}</div>}{showCreate && section === "Products" && <form className="admin-create-form admin-product-create-modal admin-product-compact-modal" onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); const nameFa = String(form.get("nameFa") ?? "").trim(); const descriptionFa = String(form.get("descriptionFa") ?? "").trim(); if (!/[؀-ۿ]/.test(nameFa)) { setError(language === "fa" ? "نام فارسی محصول را با حروف فارسی وارد کنید." : "Enter the Persian product name using Persian letters."); return; } if (/[؀-ۿ]/.test(String(form.get("name")))) { setError(language === "fa" ? "نام انگلیسی محصول نباید حروف فارسی داشته باشد." : "The English product name must not contain Persian letters."); return; } void mutate("/products", { method: "POST", body: JSON.stringify({ name: String(form.get("name")).trim(), nameFa, description: String(form.get("description") ?? "").trim(), descriptionFa, slug: makeProductSlug(String(form.get("name"))), brand: form.get("brand"), sku: String(form.get("sku")).trim(), price: language === "fa" ? Number(form.get("price")) / 100000 : Number(form.get("price")), stock: Number(form.get("stock")), status: form.get("status") || "ACTIVE", categoryIds: form.getAll("categoryIds") }) }, language === "fa" ? "محصول با موفقیت ساخته شد." : "Product created successfully."); }}>
    <div className="admin-product-modal-heading"><div><h2>{language === "fa" ? "محصول جدید" : "New product"}</h2><p>{language === "fa" ? "اطلاعات محصول را به هر دو زبان وارد کنید" : "Enter the product details in both languages."}</p></div><button type="button" className="admin-product-modal-close" onClick={() => setShowCreate(false)} aria-label={language === "fa" ? "بستن" : "Close"}>×</button></div>
    <div className="admin-product-modal-grid">
      <label><span>{language === "fa" ? "نام محصول (انگلیسی)" : "Product name"}</span><input name="name" dir="ltr" data-no-translate placeholder="Classic Oxford Shirt" required minLength={2} autoFocus /></label>
      <label><span>{language === "fa" ? "نام فارسی محصول" : "Persian product name"}</span><input name="nameFa" dir="rtl" lang="fa" placeholder="پیراهن آکسفورد کلاسیک" required minLength={2} /></label>
      <label><span>{language === "fa" ? "گروه مخاطب" : "Audience"}</span><AdminProductFormDropdown name="categoryIds" placeholder={language === "fa" ? "انتخاب گروه مخاطب" : "Select audience"} options={categories.filter((category) => ["Men", "Women", "Children"].includes(category.name)).map((category) => ({ value: category.id, label: language === "fa" ? ({ Men: "مردانه", Women: "زنانه", Children: "کودک" }[category.name] ?? category.name) : category.name }))} /></label>
      <label><span>{language === "fa" ? "نوع محصول" : "Product type"}</span><AdminProductFormDropdown name="categoryIds" placeholder={language === "fa" ? "انتخاب نوع محصول" : "Select product type"} options={categories.filter((category) => !["Men", "Women", "Children"].includes(category.name)).map((category) => ({ value: category.id, label: language === "fa" ? ({ Clothing: "لباس", Bags: "کیف", Shoes: "کفش", Watches: "ساعت", Accessories: "اکسسوری" }[category.name] ?? category.name) : category.name }))} /></label>
      <label><span>{language === "fa" ? "برند" : "Brand"}</span><AdminProductFormDropdown name="brand" placeholder={language === "fa" ? "انتخاب برند" : "Select brand"} options={["Madar Style", "Gucci", "Prada", "Chanel", "Dior", "Versace", "Burberry", "Balenciaga", "Louis Vuitton", "Zara", "Nike", "Adidas", "Ralph Lauren"].map((brand) => ({ value: brand, label: language === "fa" ? (brandFa[brand] ?? brand) : brand }))} /></label>
      <label><span>{language === "fa" ? "وضعیت" : "Status"}</span><AdminProductFormDropdown name="status" initialValue="ACTIVE" placeholder={language === "fa" ? "انتخاب وضعیت" : "Select status"} options={[{ value: "ACTIVE", label: language === "fa" ? "فعال" : "Active" }, { value: "DRAFT", label: language === "fa" ? "پیش‌نویس" : "Draft" }]} /></label>
      <label><span>{language === "fa" ? "شناسه کالا (SKU)" : "SKU"}</span><input name="sku" dir="ltr" placeholder="MS-001" required minLength={2} /></label>
      <label><span>{language === "fa" ? "قیمت" : "Price"}</span><div className="admin-number-field"><input name="price" type="number" min={language === "fa" ? "1000" : "0.01"} step={language === "fa" ? "1000" : "0.01"} placeholder="0" required /><small>{language === "fa" ? "تومان" : "USD"}</small></div></label>
      <label><span>{language === "fa" ? "موجودی" : "Stock"}</span><div className="admin-number-field"><input name="stock" type="number" min="0" step="1" placeholder="0" required /><small>{language === "fa" ? "عدد" : "units"}</small></div></label>
      <AdminProductImagePicker language={language} />
      <label><span>{language === "fa" ? "توضیحات (انگلیسی)" : "Description"}</span><textarea name="description" dir="ltr" rows={2} className="admin-product-textarea" placeholder={language === "fa" ? "اختیاری" : "Optional"} /></label>
      <label><span>{language === "fa" ? "توضیحات فارسی" : "Persian description"}</span><textarea name="descriptionFa" dir="rtl" lang="fa" rows={2} className="admin-product-textarea" placeholder={language === "fa" ? "اختیاری" : "Optional"} /></label>
    </div>
    {error && <div className="admin-feedback error" role="alert" style={{ position: "static", inset: "auto", transform: "none", width: "auto", margin: "0 20px 10px", boxShadow: "none" }}>{error}</div>}
    <div className="admin-product-modal-actions"><button type="button" onClick={() => setShowCreate(false)}>{language === "fa" ? "انصراف" : "Cancel"}</button><button className="primary" disabled={submitting}>{language === "fa" ? "افزودن محصول" : "Create product"}</button></div>
</form>}{editingProduct && section === "Products" && <form className="admin-create-form admin-product-create-modal admin-product-edit-modal" key={editingProduct.id} onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); const categoryIds = form.getAll("categoryIds").map(String).filter(Boolean); const imageUrl = String(form.get("imageUrl") ?? ""); const imageRemoved = form.get("imageRemoved") === "1"; void mutate(`/products/${editingProduct.id}`, { method: "PUT", body: JSON.stringify({ name: String(form.get("name")).trim(), nameFa: String(form.get("nameFa") ?? "").trim(), slug: String(form.get("slug")).trim(), description: String(form.get("description") ?? ""), descriptionFa: String(form.get("descriptionFa") ?? "").trim(), brand: form.get("brand"), status: form.get("status"), featured: form.get("featured") === "on", categoryIds }) }, language === "fa" ? "محصول با موفقیت ویرایش شد." : "Product updated successfully.", { productId: editingProduct.id, imageUrl, imageRemoved, previous: editingProduct.images?.[0] ?? null }); }}>
    <div className="admin-product-modal-heading"><div><h2>{language === "fa" ? "ویرایش محصول" : "Edit product"}</h2><p>{language === "fa" ? "اطلاعات محصول را به‌روزرسانی کنید" : "Update the product information."}</p></div><button type="button" className="admin-product-modal-close" onClick={() => setEditingProduct(null)} aria-label={language === "fa" ? "بستن" : "Close"}>×</button></div>
    <div className="admin-product-modal-grid">
      <label><span>{language === "fa" ? "نام محصول (انگلیسی)" : "Product name"}</span><input name="name" dir="ltr" defaultValue={editingProduct.name} required minLength={2} /></label>
      <label><span>{language === "fa" ? "نام فارسی محصول" : "Persian product name"}</span><input name="nameFa" dir="rtl" lang="fa" defaultValue={editingProduct.nameFa ?? ""} /></label>
      <label><span>{language === "fa" ? "گروه مخاطب" : "Audience"}</span><AdminProductFormDropdown name="categoryIds" initialValue={editingProduct.categories?.find((entry) => ["Men", "Women", "Children"].includes(entry.category.name))?.categoryId} placeholder={language === "fa" ? "انتخاب گروه مخاطب" : "Select audience"} options={categories.filter((category) => ["Men", "Women", "Children"].includes(category.name)).map((category) => ({ value: category.id, label: language === "fa" ? ({ Men: "مردانه", Women: "زنانه", Children: "کودک" }[category.name] ?? category.name) : category.name }))} /></label>
      <label><span>{language === "fa" ? "نوع محصول" : "Product type"}</span><AdminProductFormDropdown name="categoryIds" initialValue={editingProduct.categories?.find((entry) => !["Men", "Women", "Children"].includes(entry.category.name))?.categoryId} placeholder={language === "fa" ? "انتخاب نوع محصول" : "Select product type"} options={categories.filter((category) => !["Men", "Women", "Children"].includes(category.name)).map((category) => ({ value: category.id, label: language === "fa" ? ({ Clothing: "لباس", Bags: "کیف", Shoes: "کفش", Watches: "ساعت", Accessories: "اکسسوری" }[category.name] ?? category.name) : category.name }))} /></label>
      <label><span>{language === "fa" ? "برند" : "Brand"}</span><AdminProductFormDropdown name="brand" initialValue={editingProduct.brand} placeholder={language === "fa" ? "انتخاب برند" : "Select brand"} options={Array.from(new Set(["Madar Style", "Gucci", "Prada", "Chanel", "Dior", "Versace", "Burberry", "Balenciaga", "Louis Vuitton", "Zara", "Nike", "Adidas", "Ralph Lauren", editingProduct.brand ?? ""])).filter(Boolean).map((brand) => ({ value: brand, label: language === "fa" ? (brandFa[brand] ?? brand) : brand }))} /></label>
      <label><span>{language === "fa" ? "وضعیت" : "Status"}</span><AdminProductFormDropdown name="status" initialValue={editingProduct.status} placeholder={language === "fa" ? "انتخاب وضعیت" : "Select status"} options={[{ value: "ACTIVE", label: language === "fa" ? "فعال" : "Active" }, { value: "DRAFT", label: language === "fa" ? "پیش‌نویس" : "Draft" }, { value: "ARCHIVED", label: language === "fa" ? "بایگانی‌شده" : "Archived" }]} /></label>
      <label><span>{language === "fa" ? "توضیحات (انگلیسی)" : "Description"}</span><textarea name="description" dir="ltr" rows={2} defaultValue={editingProduct.description ?? ""} className="admin-product-textarea" /></label>
      <label><span>{language === "fa" ? "توضیحات فارسی" : "Persian description"}</span><textarea name="descriptionFa" dir="rtl" lang="fa" rows={2} defaultValue={editingProduct.descriptionFa ?? ""} className="admin-product-textarea" /></label>
      <label><span>{language === "fa" ? "نامک (قفل‌شده)" : "Slug (locked)"}</span><input name="slug" dir="ltr" defaultValue={editingProduct.slug} readOnly aria-readonly="true" title={language === "fa" ? "نامک بخشی از آدرس محصول است و پس از ساخت تغییر نمی‌کند." : "The slug is part of the product URL and cannot be changed after creation."} style={{ background: "#f3efea", color: "#7a7068", cursor: "not-allowed" }} /></label>
      <label className="admin-product-checkbox"><input name="featured" type="checkbox" defaultChecked={editingProduct.featured} /><span>{language === "fa" ? "محصول ویژه" : "Featured product"}</span></label>
      <AdminProductImagePicker language={language} initialImage={editingProduct.images?.[0]?.url ?? ""} editing />
    </div>
    {error && <div className="admin-feedback error" role="alert" style={{ position: "static", inset: "auto", transform: "none", width: "auto", margin: "0 22px 14px", boxShadow: "none" }}>{error}</div>}
    <div className="admin-product-modal-actions"><button type="button" onClick={() => setEditingProduct(null)}>{language === "fa" ? "انصراف" : "Cancel"}</button><button className="primary" disabled={submitting}>{language === "fa" ? "ذخیره تغییرات" : "Save changes"}</button></div>
</form>}{showCreate && section === "Categories" && <form className="admin-create-form compact" onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); void mutate("/categories", { method: "POST", body: JSON.stringify({ name: form.get("name"), slug: form.get("slug"), isActive: true }) }, "Category created successfully."); }}><h2>New category</h2><input name="name" placeholder="Category name" required /><input name="slug" placeholder="category-slug" required /><div><button type="button" onClick={() => setShowCreate(false)}>Cancel</button><button className="primary">Create category</button></div></form>}{showCreate && section === "Discounts" && <form className="admin-create-form" onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); void mutate("/discounts", { method: "POST", body: JSON.stringify({ name: form.get("name"), code: form.get("code"), type: "PERCENTAGE", value: Number(form.get("value")), startsAt: new Date(String(form.get("startsAt"))).toISOString(), isActive: true }) }, "Discount created successfully."); }}><h2>New discount</h2><input name="name" placeholder="Discount name" required /><input name="code" placeholder="CODE" required /><input name="value" type="number" min="0" max="100" placeholder="Percentage" required /><input name="startsAt" type="datetime-local" required /><div><button type="button" onClick={() => setShowCreate(false)}>Cancel</button><button className="primary">Create discount</button></div></form>}{section === "Categories" && <div className="admin-category-table-action"><button className="primary" onClick={() => setShowCreate((value) => !value)}>{language === "fa" ? "+ افزودن دسته‌بندی" : "+ Add Category"}</button></div>}{loading ? <div className="admin-resource-loading">{language === "fa" && section === "Orders" ? "در حال بارگذاری سفارش‌ها…" : language === "fa" && section === "Products" ? "در حال بارگذاری محصولات…" : <>Loading {section.toLowerCase()}…</>}</div> : <div className="admin-resource-table"><table><thead><tr>{section === "Products" && <><th>PRODUCT</th><th>BRAND</th><th>PRICE</th><th>STOCK</th><th>STATUS</th><th>ACTIONS</th></>}{section === "Orders" && <><th>ORDER</th><th>CUSTOMER</th><th>TOTAL</th><th>PAYMENT</th><th>STATUS</th><th className="admin-order-actions" data-no-translate>{language === "fa" ? "عملیات" : "ACTIONS"}</th></>}{section === "Categories" && <><th>CATEGORY</th><th>PRODUCTS</th><th>STATUS</th></>}{section === "Customers" && <><th>CUSTOMER</th><th>EMAIL</th><th>ORDERS</th><th>STATUS</th></>}{section === "Discounts" && <><th>DISCOUNT</th><th>CODE</th><th>VALUE</th><th>STATUS</th></>}{section === "Homepage" && <><th>SECTION</th><th>TITLE</th><th>STATUS</th></>}</tr></thead><tbody>{items.map((item) => <tr key={item.id}>{section === "Products" && <><td><strong>{language === "fa" && item.nameFa ? item.nameFa : item.name}</strong><small>{item.slug}</small></td><td>{language === "fa" ? brandFa[item.brand ?? ""] ?? item.brand : item.brand}</td><td>{item.variants?.[0] ? language === "fa" ? `${(Number(item.variants[0].price) * 100000).toLocaleString("fa-IR")} تومان` : `$${Number(item.variants[0].price).toFixed(2)}` : "—"}</td><td>{item.variants?.[0] ? language === "fa" ? `${item.variants.reduce((sum: number, variant: NonNullable<AdminItem["variants"]>[number]) => sum + variant.stock, 0).toLocaleString("fa-IR")} عدد` : `${item.variants.reduce((sum: number, variant: NonNullable<AdminItem["variants"]>[number]) => sum + variant.stock, 0)} units` : "—"}</td><td><span className={`resource-status ${item.status === "ACTIVE" ? "active" : item.status === "DRAFT" ? "draft" : ""}`} data-no-translate>{productStatusLabel(item.status, language)}</span></td><td className="admin-product-actions"><span className="admin-product-action-buttons"><button type="button" className="admin-product-edit" aria-label={language === "fa" ? "ویرایش محصول" : "Edit product"} title={language === "fa" ? "ویرایش محصول" : "Edit product"} onClick={() => setEditingProduct(item)}>{language === "fa" ? "ویرایش" : "Edit"}</button><button type="button" aria-label={item.status === "ARCHIVED" ? (language === "fa" ? "فعال‌سازی محصول" : "Activate product") : (language === "fa" ? "بایگانی محصول" : "Archive product")} title={item.status === "ARCHIVED" ? (language === "fa" ? "فعال‌سازی محصول" : "Activate product") : (language === "fa" ? "بایگانی محصول" : "Archive product")} onClick={async () => { if (await confirmProductArchive(item)) void mutate(`/products/${item.id}`, { method: "DELETE" }, ""); }}>{item.status === "ARCHIVED" ? "Activate" : "Archive"}</button></span></td></>}{section === "Orders" && <><td><strong><OrderCode value={item.number ?? ""} /></strong><small>{new Date(item.placedAt).toLocaleDateString()}</small></td><td>{item.user ? adminDisplayName(item.user, language) : item.email}</td><td>${Number(item.grandTotal).toFixed(2)}</td><td>{item.paymentStatus}</td><td><select value={item.status} onChange={(event) => void mutate(`/orders/${item.id}/status`, { method: "PATCH", body: JSON.stringify({ status: event.target.value }) }, "Order status updated.")}>{statusOptions.map((status) => <option key={status}>{status}</option>)}</select></td><td className="admin-order-actions"><span className="admin-order-action-buttons"><AdminOrderNoteButton number={item.number ?? item.id} note={item.customerNote} language={language} /><AdminOrderDeleteButton number={item.number ?? item.id} language={language} onDelete={() => deleteOrder(item)} /></span></td></>}{section === "Categories" && <><td><strong>{item.name}</strong></td><td>{item._count?.products ?? 0}</td><td><button onClick={() => void mutate(`/categories/${item.id}`, { method: "PUT", body: JSON.stringify({ isActive: !item.isActive }) }, "")}><span className={`resource-status ${item.isActive ? "active" : ""}`}>{item.isActive ? "ACTIVE" : "INACTIVE"}</span></button></td></>}{section === "Customers" && <><td><strong className={/[؀-ۿ]/.test(adminDisplayName({ firstName: item.firstName ?? "", lastName: item.lastName ?? "", firstNameFa: item.firstNameFa, lastNameFa: item.lastNameFa }, language)) ? "admin-customer-name-fa" : undefined} lang={/[؀-ۿ]/.test(adminDisplayName({ firstName: item.firstName ?? "", lastName: item.lastName ?? "", firstNameFa: item.firstNameFa, lastNameFa: item.lastNameFa }, language)) ? "fa" : undefined} dir="auto">{adminDisplayName({ firstName: item.firstName ?? "", lastName: item.lastName ?? "", firstNameFa: item.firstNameFa, lastNameFa: item.lastNameFa }, language)}</strong></td><td>{item.email}</td><td>{item._count?.orders ?? 0}</td><td><span className={`resource-status ${item.isOnline ? "active" : ""}`}>{item.isOnline ? "ONLINE" : "OFFLINE"}</span></td></>}{section === "Discounts" && <><td><strong>{item.name}</strong></td><td>{item.code ?? "Automatic"}</td><td>{Number(item.value)} {item.type === "PERCENTAGE" ? "%" : "USD"}</td><td><button onClick={() => void mutate(`/discounts/${item.id}`, { method: "PATCH", body: JSON.stringify({ isActive: !item.isActive }) }, "Discount status updated.")}><span className={`resource-status ${item.isActive ? "active" : ""}`}>{item.isActive ? "ACTIVE" : "INACTIVE"}</span></button></td></>}{section === "Homepage" && <><td><strong>{item.key}</strong></td><td><input data-no-translate defaultValue={language === "fa" ? homepageTitleFa(item) : item.title} onBlur={(event) => { const savedValue = language === "fa" ? homepageTitleFa(item) : item.title; if (event.target.value !== savedValue) void mutate(`/homepage/sections/${item.id}`, { method: "PUT", body: JSON.stringify(language === "fa" ? { titleFa: event.target.value } : { title: event.target.value }) }, ""); }} /></td><td><button onClick={() => void mutate(`/homepage/sections/${item.id}`, { method: "PUT", body: JSON.stringify({ isActive: !item.isActive }) }, "Homepage section status updated.")}><span className={`resource-status ${item.isActive ? "active" : ""}`}>{item.isActive ? "ACTIVE" : "INACTIVE"}</span></button></td></>}</tr>)}</tbody></table>{!items.length && <p className="admin-empty-state" dir={language === "fa" ? "rtl" : "ltr"}>{language === "fa" && section === "Customers" ? "مشتری‌ای پیدا نشد." : <>No {section.toLowerCase()} found.</>}</p>}</div>}</section>;
};

export default function AdminPanel() {
  const [adminLanguage, setAdminLanguage] = useState<"fa" | "en">(() => localStorage.getItem("madar-language") === "fa" ? "fa" : "en");
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);
  const [headerProfileOpen, setHeaderProfileOpen] = useState(false);
  const headerProfileRef = useRef<HTMLDivElement>(null);
  const [token, setToken] = useState(() => localStorage.getItem("madar-admin-token") ?? "");
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [administrators, setAdministrators] = useState<AdminUser[]>([]);
  const [settingsPage, setSettingsPage] = useState(1);
  const settingsPageSize = useTablePageSize("Settings");
  const [authLoading, setAuthLoading] = useState(Boolean(token));
  const [activeNav, setActiveNav] = useState("Overview");
  const [range, setRange] = useState("30 days");
  const [revenueGoal, setRevenueGoal] = useState(() => Math.max(1, Number(localStorage.getItem("madar-revenue-goal-v3")) || 50000));
  const [goalEditing, setGoalEditing] = useState(false);
  const [goalDraft, setGoalDraft] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [metrics, setMetrics] = useState({ revenue: 0, orders: 0, customers: 0, conversionRate: 0 });
  const [revenueSeries, setRevenueSeries] = useState<Array<{ date: string; revenue: number }>>([]);
  const [orders, setOrders] = useState<Array<{ id: string; customer: string; item: string; total: string; status: string; tone: string; }>>([]);
  const [products, setProducts] = useState<Array<{ name: string; category: string; sales: number; revenue: number; color: string; }>>([]);
  const [inventory, setInventory] = useState({ inStock: 0, lowStock: 0, outOfStock: 0 });
  const [dashboardError, setDashboardError] = useState("");
  const [managementSearch] = useState("");
  const [passwordEditing, setPasswordEditing] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");

  useEffect(() => {
    if (!passwordMessage) return;
    const timer = window.setTimeout(() => setPasswordMessage(""), 4000);
    return () => window.clearTimeout(timer);
  }, [passwordMessage]);

  useEffect(() => {
    document.body.classList.toggle("admin-analytics-view", activeNav === "Analytics");
    return () => document.body.classList.remove("admin-analytics-view");
  }, [activeNav]);

  useEffect(() => {
    if (activeNav !== "Settings" || !token) return;
    let cancelled = false;
    fetch(`${API_URL}/admin/accounts`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (response) => {
        const data = await response.json().catch(() => null) as AdminUser[] | { error?: string; } | null;
        if (!response.ok) throw new Error(!Array.isArray(data) ? data?.error ?? "Could not load administrators." : "Could not load administrators.");
        if (!cancelled) setAdministrators(Array.isArray(data) ? data : []);
      })
      .catch((reason) => { if (!cancelled) setPasswordMessage(reason instanceof Error ? reason.message : "Could not load administrators."); });
    return () => { cancelled = true; };
  }, [activeNav, token]);

  useEffect(() => {
    if (activeNav !== "Settings") return;
    const table = document.querySelector<HTMLElement>(".admin-accounts-table");
    if (!table) return;
    const pageSize = settingsPageSize;
    const pageCount = Math.max(1, Math.ceil(administrators.length / pageSize));
    const currentPage = Math.min(settingsPage, pageCount);
    if (currentPage !== settingsPage) { setSettingsPage(currentPage); return; }
    const rows = Array.from(table.querySelectorAll<HTMLTableRowElement>("tbody tr"));
    rows.forEach((row, index) => { row.hidden = index < (currentPage - 1) * pageSize || index >= currentPage * pageSize; });
    table.querySelector(".admin-pagination")?.remove();
    const footer = document.createElement("nav"); footer.className = "admin-pagination admin-settings-pagination";
    const summary = document.createElement("span"); summary.textContent = adminLanguage === "fa" ? `مجموعاً ${administrators.length.toLocaleString("fa-IR")} مدیر │ صفحه ${currentPage.toLocaleString("fa-IR")} از ${pageCount.toLocaleString("fa-IR")}` : `${administrators.length.toLocaleString()} administrators · Page ${currentPage} of ${pageCount}`;
    const pages = document.createElement("div"); pages.className = "admin-pagination-pages";
    const previous = document.createElement("button"); previous.type = "button"; previous.className = "admin-pagination-arrow"; previous.disabled = currentPage <= 1; previous.onclick = () => setSettingsPage((page) => Math.max(1, page - 1)); previous.setAttribute("aria-label", adminLanguage === "fa" ? "صفحه قبل" : "Previous page"); previous.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 6-6 6 6 6"/></svg>'; pages.append(previous);
    const firstPage = Math.max(1, Math.min(currentPage - 1, pageCount - 2));
    Array.from({ length: Math.min(3, pageCount) }, (_, index) => firstPage + index).forEach((pageNumber) => { const button = document.createElement("button"); button.type = "button"; button.textContent = adminLanguage === "fa" ? pageNumber.toLocaleString("fa-IR") : String(pageNumber); if (pageNumber === currentPage) { button.className = "active"; button.setAttribute("aria-current", "page"); } button.onclick = () => setSettingsPage(pageNumber); pages.append(button); });
    const next = document.createElement("button"); next.type = "button"; next.className = "admin-pagination-arrow"; next.disabled = currentPage >= pageCount; next.onclick = () => setSettingsPage((page) => Math.min(pageCount, page + 1)); next.setAttribute("aria-label", adminLanguage === "fa" ? "صفحه بعد" : "Next page"); next.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 6 6 6-6 6"/></svg>'; pages.append(next);
    footer.append(summary, pages); table.append(footer);
    return () => { footer.remove(); rows.forEach((row) => { row.hidden = false; }); };
  }, [activeNav, administrators, adminLanguage, settingsPage, settingsPageSize]);

  useEffect(() => {
    if (!passwordMessage) return;
    const feedback = document.querySelector<HTMLElement>(".admin-password-message");
    if (!feedback) return;
    if (passwordMessage.includes("موفقیت")) {
      feedback.classList.remove("error");
      feedback.classList.add("success");
    }
    feedback.classList.add("admin-dismissible-feedback");
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "×";
    button.setAttribute("aria-label", adminLanguage === "fa" ? "بستن پیام" : "Dismiss message");
    const dismiss = () => setPasswordMessage("");
    button.addEventListener("click", dismiss);
    feedback.append(button);
    return () => {
      button.removeEventListener("click", dismiss);
      button.remove();
      feedback.classList.remove("admin-dismissible-feedback");
    };
  }, [passwordMessage, adminLanguage]);

  useEffect(() => {
    if (activeNav !== "Settings" || !adminUser) return;
    const rows = document.querySelectorAll<HTMLTableRowElement>(".admin-accounts-table tbody tr");
    if (!rows.length) return;
    const cleanups: Array<() => void> = [];
    rows.forEach((row, index) => {
      const administrator = administrators[index];
      const actionCell = row.lastElementChild as HTMLTableCellElement | null;
      if (!administrator || !actionCell || (adminUser.role !== "ADMIN" && administrator.id !== adminUser.id)) return;
      if (actionCell.textContent?.trim() === "—") actionCell.textContent = "";
      actionCell.classList.add("admin-account-actions");
      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.className = "admin-account-edit";
      editButton.setAttribute("aria-label", adminLanguage === "fa" ? `ویرایش ${adminDisplayName(administrator, "fa")}` : `Edit ${adminDisplayName(administrator, "en")}`);
      editButton.title = adminLanguage === "fa" ? "ویرایش مدیر" : "Edit administrator";
      const openEditor = () => {
        const overlay = document.createElement("div");
        overlay.className = "admin-email-modal-overlay";
        const form = document.createElement("form");
        form.className = "admin-account-edit-modal";
        const title = document.createElement("h2");
        title.textContent = adminLanguage === "fa" ? "ویرایش اطلاعات مدیر" : "Edit administrator";
        const fieldData = [
          { name: "firstName", type: "text", label: adminLanguage === "fa" ? "نام (انگلیسی)" : "First name (English)", value: administrator.firstName, required: true },
          { name: "lastName", type: "text", label: adminLanguage === "fa" ? "نام خانوادگی (انگلیسی)" : "Last name (English)", value: administrator.lastName, required: true },
          { name: "firstNameFa", type: "text", label: adminLanguage === "fa" ? "نام (فارسی)" : "First name (Persian)", value: administrator.firstNameFa ?? "", required: true },
          { name: "lastNameFa", type: "text", label: adminLanguage === "fa" ? "نام خانوادگی (فارسی)" : "Last name (Persian)", value: administrator.lastNameFa ?? "", required: true },
          { name: "email", type: "email", label: adminLanguage === "fa" ? "ایمیل" : "Email", value: administrator.email, required: true },
          { name: "password", type: "password", label: adminLanguage === "fa" ? "رمز عبور جدید (اختیاری)" : "New password (optional)", value: "", required: false },
        ];
        const labels = fieldData.map((field) => {
          const label = document.createElement("label");
          label.textContent = field.label;
          const input = document.createElement("input");
          input.name = field.name; input.type = field.type; input.value = field.value; input.required = field.required; input.dir = "auto";
          input.setAttribute("autocomplete", field.name === "password" ? "new-password" : field.name);
          label.append(input);
          return label;
        });
        const actions = document.createElement("div");
        const cancel = document.createElement("button");
        cancel.type = "button";
        cancel.textContent = adminLanguage === "fa" ? "انصراف" : "Cancel";
        const save = document.createElement("button");
        save.type = "submit";
        save.className = "primary";
        save.textContent = adminLanguage === "fa" ? "ذخیره تغییرات" : "Save changes";
        actions.append(cancel, save);
        form.append(title, ...labels, actions);
        overlay.append(form);
        document.body.append(overlay);
        const close = () => overlay.remove();
        cancel.addEventListener("click", close);
        overlay.addEventListener("click", (event) => { if (event.target === overlay) close(); });
        form.addEventListener("submit", async (event) => {
          event.preventDefault();
          save.disabled = true;
          try {
            const values = Object.fromEntries(new FormData(form).entries());
            const response = await fetch(`${API_URL}/admin/accounts/${administrator.id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(values) });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error ?? "Administrator update failed.");
            setAdministrators((current) => current.map((item) => item.id === administrator.id ? { ...data.user as AdminUser, isOnline: item.isOnline } : item));
            if (administrator.id === adminUser.id) setAdminUser(data.user as AdminUser);
            setPasswordMessage(adminLanguage === "fa" ? "اطلاعات مدیر با موفقیت ویرایش شد." : "Administrator updated successfully.");
            close();
          } catch (reason) {
            const message = reason instanceof Error ? reason.message : "Administrator update failed.";
            setPasswordMessage(adminLanguage === "fa" ? ({
              "An account with this email already exists.": "این ایمیل قبلاً برای حساب دیگری ثبت شده است.",
              "English and Persian first and last names are required.": "نام و نام خانوادگی انگلیسی و فارسی الزامی است.",
              "The English name must not contain Persian letters.": "نام انگلیسی نباید شامل حروف فارسی باشد.",
              "The Persian name must be written in Persian letters.": "نام فارسی باید با حروف فارسی نوشته شود.",
              "Password must be between 8 and 200 characters.": "رمز عبور باید بین ۸ تا ۲۰۰ کاراکتر باشد.",
              "Invalid request data.": "اطلاعات واردشده معتبر نیست.",
            }[message] ?? "ویرایش اطلاعات مدیر ناموفق بود.") : message);
            save.disabled = false;
          }
        });
        form.querySelector<HTMLInputElement>("input")?.focus();
      };
      editButton.addEventListener("click", openEditor);
      actionCell.prepend(editButton);
      cleanups.push(() => { editButton.removeEventListener("click", openEditor); editButton.remove(); actionCell.classList.remove("admin-account-actions"); });
    });
    return () => {
      cleanups.forEach((cleanup) => cleanup());
      document.querySelector(".admin-email-modal-overlay")?.remove();
    };
  }, [activeNav, adminUser, adminLanguage, token, administrators]);

  useEffect(() => {
    if (activeNav !== "Settings" || adminUser?.role !== "ADMIN") return;
    const rows = document.querySelectorAll<HTMLTableRowElement>(".admin-accounts-table tbody tr");
    const cleanups: Array<() => void> = [];
    rows.forEach((row, index) => {
      const administrator = administrators[index];
      const deleteButton = row.querySelector<HTMLButtonElement>(".admin-account-delete");
      if (!administrator || !deleteButton) return;
      const handleDelete = (event: MouseEvent) => {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        const overlay = document.createElement("div");
        overlay.className = "admin-delete-confirm-overlay";
        const dialog = document.createElement("div");
        dialog.className = "admin-delete-confirm";
        dialog.setAttribute("role", "alertdialog");
        dialog.setAttribute("aria-modal", "true");
        const icon = document.createElement("span");
        icon.className = "admin-delete-confirm-icon";
        const title = document.createElement("h2");
        title.textContent = adminLanguage === "fa" ? "حذف حساب مدیر" : "Delete administrator";
        const description = document.createElement("p");
        const name = adminDisplayName(administrator, adminLanguage);
        description.textContent = adminLanguage === "fa" ? `آیا از حذف مدیر «${name}» مطمئن هستید؟\nاین عملیات قابل بازگشت نیست.` : `Delete administrator “⁨${name}⁩”?\nThis action cannot be undone.`;
        const actions = document.createElement("div");
        const cancel = document.createElement("button");
        cancel.type = "button";
        cancel.textContent = adminLanguage === "fa" ? "انصراف" : "Cancel";
        const confirmDelete = document.createElement("button");
        confirmDelete.type = "button";
        confirmDelete.className = "danger";
        confirmDelete.textContent = adminLanguage === "fa" ? "حذف مدیر" : "Delete administrator";
        actions.append(cancel, confirmDelete);
        dialog.append(icon, title, description, actions);
        overlay.append(dialog);
        document.body.append(overlay);
        const close = () => overlay.remove();
        cancel.addEventListener("click", close);
        overlay.addEventListener("click", (clickEvent) => { if (clickEvent.target === overlay) close(); });
        confirmDelete.addEventListener("click", async () => {
          confirmDelete.disabled = true;
          cancel.disabled = true;
          try {
            const response = await fetch(`${API_URL}/admin/accounts/${administrator.id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
            const data = response.status === 204 ? null : await response.json().catch(() => null) as { error?: string; } | null;
            if (!response.ok) throw new Error(data?.error ?? "Administrator deletion failed.");
            setAdministrators((current) => current.filter((item) => item.id !== administrator.id));
            setPasswordMessage(adminLanguage === "fa" ? "حساب مدیر با موفقیت حذف شد." : "Administrator deleted successfully.");
            close();
          } catch (reason) {
            setPasswordMessage(reason instanceof Error ? reason.message : "Administrator deletion failed.");
            close();
          }
        });
        cancel.focus();
      };
      deleteButton.addEventListener("click", handleDelete, true);
      cleanups.push(() => deleteButton.removeEventListener("click", handleDelete, true));
    });
    return () => { cleanups.forEach((cleanup) => cleanup()); document.querySelector(".admin-delete-confirm-overlay")?.remove(); };
  }, [activeNav, adminUser, adminLanguage, token, administrators]);

  useEffect(() => {
    if (activeNav !== "Settings" || adminUser?.role !== "ADMIN") return;
    const header = document.querySelector<HTMLElement>(".admin-content > .admin-resource-page > header");
    if (!header) return;
    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.className = "admin-add-manager";
    addButton.textContent = adminLanguage === "fa" ? "+ افزودن مدیر" : "+ Add administrator";
    header.insertBefore(addButton, header.lastElementChild);
    const openModal = () => {
      const overlay = document.createElement("div");
      overlay.className = "admin-manager-modal-overlay";
      const form = document.createElement("form");
      form.className = "admin-manager-modal";
      const title = document.createElement("h2");
      title.textContent = adminLanguage === "fa" ? "افزودن مدیر جدید" : "Add administrator";
      const fields = [
        { name: "firstName", type: "text", fa: "نام (انگلیسی)", en: "First name (English)", min: 0 },
        { name: "lastName", type: "text", fa: "نام خانوادگی (انگلیسی)", en: "Last name (English)", min: 0 },
        { name: "firstNameFa", type: "text", fa: "نام (فارسی)", en: "First name (Persian)", min: 0 },
        { name: "lastNameFa", type: "text", fa: "نام خانوادگی (فارسی)", en: "Last name (Persian)", min: 0 },
        { name: "email", type: "email", fa: "ایمیل", en: "Email", min: 0 },
        { name: "password", type: "password", fa: "رمز عبور", en: "Password", min: 0 },
      ];
      form.append(title);
      fields.forEach((field) => {
        const label = document.createElement("label");
        label.textContent = adminLanguage === "fa" ? field.fa : field.en;
        const input = document.createElement("input");
        input.name = field.name;
        input.type = field.type;
        input.required = true;
        if (field.name === "firstName" || field.name === "lastName") { input.dir = "ltr"; input.lang = "en"; }
        if (field.name === "firstNameFa" || field.name === "lastNameFa") { input.dir = "rtl"; input.lang = "fa"; }
        if (field.min) input.minLength = field.min;
        input.setAttribute("autocomplete", field.name === "password" ? "new-password" : field.name);
        label.append(input);
        form.append(label);
      });
      const actions = document.createElement("div");
      const cancel = document.createElement("button");
      cancel.type = "button";
      cancel.textContent = adminLanguage === "fa" ? "انصراف" : "Cancel";
      const save = document.createElement("button");
      save.type = "submit";
      save.className = "primary";
      save.textContent = adminLanguage === "fa" ? "ساخت حساب مدیر" : "Create administrator";
      const formError = document.createElement("p");
      formError.className = "admin-manager-form-error";
      formError.setAttribute("role", "alert");
      formError.hidden = true;
      form.append(formError);
      actions.append(cancel, save);
      form.append(actions);
      overlay.append(form);
      document.body.append(overlay);
      const close = () => overlay.remove();
      cancel.addEventListener("click", close);
      overlay.addEventListener("click", (event) => { if (event.target === overlay) close(); });
      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        save.disabled = true;
        formError.hidden = true;
        formError.textContent = "";
        const formData = new FormData(form);
        const values = {
          firstName: String(formData.get("firstName") ?? "").trim(),
          lastName: String(formData.get("lastName") ?? "").trim(),
          firstNameFa: String(formData.get("firstNameFa") ?? "").trim(),
          lastNameFa: String(formData.get("lastNameFa") ?? "").trim(),
          email: String(formData.get("email") ?? "").trim(),
          password: String(formData.get("password") ?? ""),
        };
        try {
          const response = await fetch(`${API_URL}/admin/accounts`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(values) });
          const data = await response.json().catch(() => null) as { user?: AdminUser; error?: string; } | null;
          if (!response.ok) throw new Error(data?.error ?? "Administrator creation failed.");
          if (data?.user) setAdministrators((current) => current.some((item) => item.id === data.user!.id) ? current : [...current, data.user!]);
          setPasswordMessage(adminLanguage === "fa" ? "حساب مدیر جدید با موفقیت ساخته شد." : "Administrator created successfully.");
          close();
        } catch (reason) {
          const message = reason instanceof Error ? reason.message : "Administrator creation failed.";
          formError.textContent = adminLanguage === "fa" ? ({ "An account with this email already exists.": "این ایمیل قبلاً برای حساب دیگری ثبت شده است.", "Only an administrator can add another administrator.": "فقط مدیر اصلی می‌تواند مدیر جدید اضافه کند.", "English and Persian first and last names are required.": "نام و نام خانوادگی انگلیسی و فارسی الزامی است.", "The English name must not contain Persian letters.": "نام انگلیسی نباید شامل حروف فارسی باشد.", "The Persian name must be written in Persian letters.": "نام فارسی باید با حروف فارسی نوشته شود.", "Password must be between 8 and 200 characters.": "رمز عبور باید بین ۸ تا ۲۰۰ کاراکتر باشد.", "Invalid request data.": "اطلاعات واردشده معتبر نیست." }[message] ?? "ساخت حساب مدیر ناموفق بود. لطفاً دوباره تلاش کنید.") : message;
          formError.hidden = false;
          save.disabled = false;
        }
      });
      form.querySelector<HTMLInputElement>("input")?.focus();
    };
    addButton.addEventListener("click", openModal);
    return () => { addButton.removeEventListener("click", openModal); addButton.remove(); document.querySelector(".admin-manager-modal-overlay")?.remove(); };
  }, [activeNav, adminUser?.role, adminLanguage, token]);

  const clearAdminSession = () => {
    localStorage.removeItem("madar-admin-token");
    setToken("");
    setAdminUser(null);
  };

  useEffect(() => {
    localStorage.setItem("madar-admin-language", adminLanguage);
    localStorage.setItem("madar-language", adminLanguage);
    document.body.classList.toggle("admin-fa", adminLanguage === "fa");
    const cleanup = applySiteLanguage(adminLanguage);
    return () => { cleanup(); document.body.classList.remove("admin-fa"); };
  }, [adminLanguage]);

  useEffect(() => {
    if (!headerProfileOpen) return;
    const closeProfileMenu = (event: MouseEvent) => { if (!headerProfileRef.current?.contains(event.target as Node)) setHeaderProfileOpen(false); };
    const closeWithEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setHeaderProfileOpen(false); };
    document.addEventListener("mousedown", closeProfileMenu);
    document.addEventListener("keydown", closeWithEscape);
    return () => { document.removeEventListener("mousedown", closeProfileMenu); document.removeEventListener("keydown", closeWithEscape); };
  }, [headerProfileOpen]);

  useEffect(() => {
    if (!languageMenuOpen) return;
    const closeLanguageMenu = (event: MouseEvent) => {
      if (!(event.target as Element).closest(".admin-language-selector")) setLanguageMenuOpen(false);
    };
    const closeWithEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setLanguageMenuOpen(false); };
    document.addEventListener("mousedown", closeLanguageMenu);
    document.addEventListener("keydown", closeWithEscape);
    return () => {
      document.removeEventListener("mousedown", closeLanguageMenu);
      document.removeEventListener("keydown", closeWithEscape);
    };
  }, [languageMenuOpen]);

  const languageToggle = <div className={`admin-language-selector ${languageMenuOpen ? "is-open" : ""}`} data-no-translate><button className="admin-language-toggle" type="button" onClick={() => setLanguageMenuOpen((open) => !open)} aria-label="Choose language" aria-expanded={languageMenuOpen}><AdminLanguageFlag language={adminLanguage} /><svg className="admin-language-chevron" viewBox="0 0 10 6" aria-hidden="true"><path d="m1 1 4 4 4-4" /></svg></button>{languageMenuOpen && <div className="admin-language-menu" role="menu"><button className={adminLanguage === "fa" ? "active" : ""} type="button" role="menuitem" onClick={() => { setAdminLanguage("fa"); setLanguageMenuOpen(false); }}><AdminLanguageFlag language="fa" /><span className="admin-language-fa-label">فارسی</span>{adminLanguage === "fa" && <b>✓</b>}</button><button className={adminLanguage === "en" ? "active" : ""} type="button" role="menuitem" onClick={() => { setAdminLanguage("en"); setLanguageMenuOpen(false); }}><AdminLanguageFlag language="en" /><span>English</span>{adminLanguage === "en" && <b>✓</b>}</button></div>}</div>;

  useEffect(() => {
    if (!token) return;
    fetch(`${API_URL}/auth/me`, { headers: { Authorization: `Bearer ${token}` } }).then(async (response) => { const data = await response.json(); if (!response.ok || !["ADMIN", "STAFF"].includes(data.user?.role)) throw new Error(); setAdminUser(data.user); }).catch(() => { localStorage.removeItem("madar-admin-token"); setToken(""); }).finally(() => setAuthLoading(false));
  }, [token]);

  useEffect(() => {
    const controller = new AbortController();
    if (!token || !adminUser) return;
    const days = range.split(" ")[0];
    fetch(`${API_URL}/admin/dashboard?days=${days}`, { signal: controller.signal, headers: { Authorization: `Bearer ${token}` } })
      .then((response) => {
        if (response.status === 401 || response.status === 403) clearAdminSession();
        if (!response.ok) throw new Error("Dashboard request failed");
        return response.json();
      })
      .then((data) => {
        setDashboardError("");
        const nextRevenueSeries = data.revenueSeries.map((point: { date: string; revenue: number; }) => ({ date: point.date, revenue: point.revenue }));
        setMetrics(data.metrics);
        setRevenueSeries(nextRevenueSeries);
        setOrders(data.recentOrders.map((order: { number: string; customer: string; customerFa?: string | null; product: string; total: number; currency?: string; paymentStatus: string; status: string; }) => ({
          id: order.number, customer: adminLanguage === "fa" && order.customerFa ? order.customerFa : order.customer, item: order.product,
          total: adminLanguage === "fa" ? `${(order.total * (order.currency === "IRT" ? 1 : 100000)).toLocaleString("fa-IR")} تومان` : `$${order.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
          status: adminLanguage === "fa"
            ? order.paymentStatus === "PAID" ? "پرداخت‌شده" : ({ PENDING: "در انتظار", PROCESSING: "در حال پردازش", SHIPPED: "ارسال‌شده", DELIVERED: "تحویل‌شده", CANCELLED: "لغوشده", REFUNDED: "بازپرداخت‌شده" } as Record<string, string>)[order.status] ?? "در انتظار"
            : order.paymentStatus === "PAID" ? "Paid" : order.status[0] + order.status.slice(1).toLowerCase(),
          tone: order.paymentStatus === "PAID" ? "green" : order.status === "CANCELLED" || order.status === "REFUNDED" ? "red" : "amber",
        })));
        setProducts(data.topProducts.map((product: { name: string; sales: number; revenue: number; }, index: number) => ({
          name: product.name, category: "Madar Style", sales: product.sales,
          revenue: product.revenue, color: ["sand", "stone", "clay"][index % 3],
        })));
        setInventory(data.inventory);
      })
      .catch((error) => { if (error.name !== "AbortError") setDashboardError(error instanceof Error ? error.message : "Dashboard request failed"); });
    return () => controller.abort();
  }, [token, adminUser, range, adminLanguage]);

  useEffect(() => {
    if (!dashboardError) return;
    const timer = window.setTimeout(() => setDashboardError(""), 3000);
    return () => window.clearTimeout(timer);
  }, [dashboardError]);

  if (authLoading) return <>{languageToggle}<div className="admin-auth-loading">Loading secure admin…</div></>;
  if (!token || !adminUser) return <>{languageToggle}<AdminLogin onLogin={(nextToken, user) => { localStorage.setItem("madar-admin-token", nextToken); setToken(nextToken); setAdminUser(user); }} /></>;
  const rangeDays = Number(range.split(" ")[0]) || 30;
  const analyticsPeriodCount = rangeDays <= 7 ? 7 : 6;
  const analyticsEnd = new Date(); analyticsEnd.setHours(23, 59, 59, 999);
  const analyticsStart = new Date(analyticsEnd); analyticsStart.setDate(analyticsEnd.getDate() - rangeDays + 1); analyticsStart.setHours(0, 0, 0, 0);
  const analyticsPeriodLength = (analyticsEnd.getTime() - analyticsStart.getTime() + 1) / analyticsPeriodCount;
  const analyticsDateFormatter = new Intl.DateTimeFormat(adminLanguage === "fa" ? "fa-IR-u-ca-persian" : "en-US", { day: "numeric", month: "short" });
  const analyticsPeriods = Array.from({ length: analyticsPeriodCount }, (_, index) => {
    const start = new Date(analyticsStart.getTime() + analyticsPeriodLength * index);
    const end = new Date(index === analyticsPeriodCount - 1 ? analyticsEnd.getTime() : analyticsStart.getTime() + analyticsPeriodLength * (index + 1) - 1);
    const revenue = revenueSeries.filter((point) => { const time = new Date(point.date).getTime(); return time >= start.getTime() && time <= end.getTime(); }).reduce((sum, point) => sum + point.revenue, 0);
    const startLabel = analyticsDateFormatter.format(start); const endLabel = analyticsDateFormatter.format(end);
    return { revenue, label: startLabel === endLabel ? startLabel : `${startLabel} ${adminLanguage === "fa" ? "تا" : "–"} ${endLabel}` };
  });
  const analyticsPeriodMax = Math.max(...analyticsPeriods.map((period) => period.revenue), 1);
  const formatAnalyticsRevenue = (value: number) => adminLanguage === "fa"
    ? `${(value * 100000).toLocaleString("fa-IR", { maximumFractionDigits: 0 })} تومان`
    : `$${value.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
  const goalPercent = Math.min(100, Math.round((metrics.revenue / revenueGoal) * 100));
  const formatGoalDraft = (value: string | number) => {
    const digits = String(value).replace(/\D/g, "").replace(/^0+(?=\d)/, "");
    return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };
  const openGoalEditor = () => { setGoalDraft(formatGoalDraft(adminLanguage === "fa" ? Math.round(revenueGoal * 100000) : revenueGoal)); setGoalEditing(true); };
  const saveRevenueGoal = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const entered = Number(goalDraft.replaceAll(",", ""));
    if (!Number.isFinite(entered) || entered <= 0) return;
    const nextGoal = adminLanguage === "fa" ? entered / 100000 : entered;
    setRevenueGoal(nextGoal);
    localStorage.setItem("madar-revenue-goal-v3", String(nextGoal));
    setGoalEditing(false);
  };
  const adjustGoalDraft = (direction: -1 | 1) => {
    const step = adminLanguage === "fa" ? 1_000_000 : 100;
    const current = Number(goalDraft.replaceAll(",", "")) || step;
    setGoalDraft(formatGoalDraft(Math.max(step, current + direction * step)));
  };
  const exportReport = async () => {
    const fa = adminLanguage === "fa";
    const reportMoney = (value: number) => fa
      ? `${Math.round(value * 100000).toLocaleString("fa-IR")} تومان`
      : `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    const revenueValue = reportMoney(metrics.revenue);
    const goalValue = reportMoney(revenueGoal);
    const unit = fa ? "تومان" : "USD";
    const rows: Array<Array<string | number>> = [
      [fa ? "گزارش مدیریتی فروشگاه مادر استایل" : "Madar Style management report"],
      [fa ? "بازه گزارش" : "Report range", fa ? range.replace("days", "روز") : range],
      [fa ? "زمان تهیه" : "Generated at", new Date().toLocaleString(fa ? "fa-IR" : "en-US", { year: "numeric", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })],
      [],
      [fa ? "شاخص‌های کلیدی" : "Key metrics"],
      [fa ? "شاخص" : "Metric", fa ? "مقدار" : "Value", fa ? "واحد" : "Unit"],
      [fa ? "درآمد کل" : "Total revenue", revenueValue, unit],
      [fa ? "تعداد سفارش‌ها" : "Orders", metrics.orders, fa ? "سفارش" : "orders"],
      [fa ? "مشتریان فعال" : "Active customers", metrics.customers, fa ? "مشتری" : "customers"],
      [fa ? "نرخ تبدیل" : "Conversion rate", metrics.conversionRate, "%"],
      [fa ? "هدف درآمد" : "Revenue target", goalValue, unit],
      [fa ? "درصد تحقق هدف" : "Goal completion", goalPercent, "%"],
      [],
      [fa ? "روند درآمد" : "Revenue trend"],
      [fa ? "بازه" : "Period", fa ? "درآمد" : "Revenue", fa ? "واحد" : "Unit"],
      ...analyticsPeriods.map((period) => [period.label, reportMoney(period.revenue), unit]),
      [],
      [fa ? "سفارش‌های اخیر" : "Recent orders"],
      [fa ? "کد سفارش" : "Order", fa ? "مشتری" : "Customer", fa ? "محصول" : "Product", fa ? "مبلغ" : "Total", fa ? "وضعیت" : "Status"],
      ...orders.map((order) => [order.id, order.customer, fa ? translateFa(order.item) : order.item, order.total, fa ? translateFa(order.status.toUpperCase()) : order.status]),
      [],
      [fa ? "محصولات پرفروش" : "Top products"],
      [fa ? "محصول" : "Product", fa ? "دسته‌بندی" : "Category", fa ? "تعداد فروش" : "Units sold", fa ? "درآمد" : "Revenue"],
      ...products.map((product) => [fa ? translateFa(product.name) : product.name, fa ? translateFa(product.category) : product.category, product.sales, formatAnalyticsRevenue(product.revenue)]),
      [],
      [fa ? "وضعیت موجودی" : "Inventory health"],
      [fa ? "موجود" : "In stock", inventory.inStock],
      [fa ? "کم‌موجود" : "Low stock", inventory.lowStock],
      [fa ? "ناموجود" : "Out of stock", inventory.outOfStock],
    ];
    void rows;
    try {
    const { jsPDF } = await import("jspdf");
    const document = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4", compress: true });
    if (fa) {
      const fontData = await fetch("/fonts/IRANYekanXFaNum-Medium.ttf").then((response) => response.arrayBuffer());
      const bytes = new Uint8Array(fontData);
      let binary = "";
      for (let index = 0; index < bytes.length; index += 0x8000) binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
      document.addFileToVFS("IRANYekan.ttf", btoa(binary));
      document.addFont("IRANYekan.ttf", "IRANYekan", "normal");
      document.setFont("IRANYekan");
    }
    const pageWidth = document.internal.pageSize.getWidth();
    document.setFillColor(56, 45, 38);
    document.rect(0, 0, pageWidth, 30, "F");
    document.setTextColor(255, 255, 255);
    document.setFontSize(19);
    document.text(fa ? "گزارش عملکرد فروشگاه" : "Store performance report", fa ? pageWidth - 12 : 12, 13, { align: fa ? "right" : "left" });
    document.setFontSize(9);
    document.setTextColor(222, 211, 202);
    document.text(fa ? `مادر استایل | ${range.replace("days", "روز")}` : `Madar Style | ${range}`, fa ? pageWidth - 12 : 12, 22, { align: fa ? "right" : "left" });
    document.text(new Date().toLocaleString(fa ? "fa-IR" : "en-US", { year: "numeric", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" }), fa ? 12 : pageWidth - 12, 22, { align: fa ? "left" : "right" });
    const text = (value: string, x: number, y: number, size = 8, color: [number, number, number] = [67, 56, 48], align: "left" | "right" | "center" = fa ? "right" : "left") => { document.setFontSize(size); document.setTextColor(...color); document.text(value, x, y, { align }); };
    const orderCodeText = (value: string, x: number, y: number, width: number) => {
      const code = normalizeOrderCode(value);
      document.setFont("helvetica", "normal");
      document.setFontSize(6);
      const size = Math.min(6, 6 * width / Math.max(document.getTextWidth(code), 1));
      text(code, x, y, size, [67, 56, 48], "left");
      document.setFont(fa ? "IRANYekan" : "helvetica", "normal");
    };
const card = (x: number, y: number, width: number, height: number) => { document.setFillColor(255, 255, 255); document.setDrawColor(226, 217, 209); document.roundedRect(x, y, width, height, 2, 2, "FD"); };
    const title = (label: string, x: number, y: number, width: number) => { document.setFillColor(111, 82, 62); document.roundedRect(x, y, width, 9, 2, 2, "F"); document.rect(x, y + 6, width, 3, "F"); text(label, fa ? x + width - 4 : x + 4, y + 6.2, 8.5, [255, 255, 255]); };
    const metricCards = [
      [fa ? "درآمد کل" : "Total revenue", reportMoney(metrics.revenue)],
      [fa ? "سفارش‌ها" : "Orders", metrics.orders.toLocaleString(fa ? "fa-IR" : "en-US")],
      [fa ? "مشتریان فعال" : "Active customers", metrics.customers.toLocaleString(fa ? "fa-IR" : "en-US")],
      [fa ? "نرخ تبدیل" : "Conversion rate", `${metrics.conversionRate.toLocaleString(fa ? "fa-IR" : "en-US")}%`],
    ];
    const metricWidth = (pageWidth - 27) / 4;
    metricCards.forEach(([label, value], index) => { const x = 12 + index * (metricWidth + 1); card(x, 35, metricWidth, 25); document.setFillColor(...([[112, 83, 63], [113, 126, 105], [169, 132, 93], [105, 113, 125]][index] as [number, number, number])); document.circle(fa ? x + metricWidth - 8 : x + 8, 43, 3, "F"); text(String(label), fa ? x + metricWidth - 14 : x + 14, 44.5, 7, [126, 115, 106]); text(String(value), fa ? x + metricWidth - 5 : x + 5, 55, 11, [52, 43, 37]); });
    const leftX = 12, leftW = 174, rightX = 191, rightW = pageWidth - rightX - 12;
    card(leftX, 65, leftW, 56); title(fa ? "روند درآمد" : "Revenue trend", leftX, 65, leftW);
    const chartMax = Math.max(...analyticsPeriods.map((period) => period.revenue), 1);
    document.setDrawColor(235, 228, 222); document.line(leftX + 8, 111, leftX + leftW - 8, 111);
    const chartStep = (leftW - 22) / analyticsPeriods.length;
    analyticsPeriods.forEach((period, index) => { const barHeight = Math.max(2, period.revenue / chartMax * 28); const x = leftX + 11 + index * chartStep; document.setFillColor(index === analyticsPeriods.length - 1 ? 111 : 190, index === analyticsPeriods.length - 1 ? 82 : 167, index === analyticsPeriods.length - 1 ? 62 : 148); document.roundedRect(x, 109 - barHeight, 10, barHeight, 1.5, 1.5, "F"); text(reportMoney(period.revenue), x + 5, 77, 5.4, [99, 87, 78], "center"); text(period.label, x + 5, 117, 5.2, [126, 115, 106], "center"); });
    card(leftX, 126, leftW, 67); title(fa ? "سفارش‌های اخیر" : "Recent orders", leftX, 126, leftW);
    const orderHeaders = fa ? ["کد", "مشتری", "محصول", "مبلغ", "وضعیت"] : ["Order", "Customer", "Product", "Total", "Status"];
    const orderWidths = [25, 41, 43, 38, 27];
    let orderY = 135; document.setFillColor(239, 232, 226); document.rect(leftX, orderY, leftW, 8, "F");
    orderHeaders.forEach((label, index) => { const start = orderWidths.slice(0, index).reduce((sum, width) => sum + width, 0); text(label, fa ? leftX + start + orderWidths[index] - 2 : leftX + start + 2, orderY + 5.3, 6.3, [86, 72, 63]); });
    orders.slice(0, 5).forEach((order, rowIndex) => { orderY = 143 + rowIndex * 9; if (rowIndex % 2) { document.setFillColor(250, 247, 244); document.rect(leftX, orderY, leftW, 9, "F"); } const values = [order.id, order.customer, fa ? translateFa(order.item) : order.item, order.total, order.status]; values.forEach((value, index) => { const start = orderWidths.slice(0, index).reduce((sum, width) => sum + width, 0); if (index === 0) { orderCodeText(String(value), leftX + start + 2, orderY + 5.8, orderWidths[index] - 4); return; } const clipped = document.splitTextToSize(String(value), orderWidths[index] - 4)[0] || ""; text(clipped, fa ? leftX + start + orderWidths[index] - 2 : leftX + start + 2, orderY + 5.8, 5.8, index === 4 ? [82, 118, 88] : [67, 56, 48]); }); });
    card(rightX, 65, rightW, 37); title(fa ? "هدف فروش" : "Revenue target", rightX, 65, rightW); text(reportMoney(revenueGoal), fa ? rightX + rightW - 5 : rightX + 5, 81, 9.5, [52, 43, 37]); text(`${goalPercent.toLocaleString(fa ? "fa-IR" : "en-US")}%`, fa ? rightX + 5 : rightX + rightW - 5, 81, 9.5, [111, 82, 62], fa ? "left" : "right"); document.setFillColor(235, 227, 220); document.roundedRect(rightX + 5, 88, rightW - 10, 4, 2, 2, "F"); document.setFillColor(111, 82, 62); document.roundedRect(fa ? rightX + rightW - 5 - (rightW - 10) * goalPercent / 100 : rightX + 5, 88, (rightW - 10) * goalPercent / 100, 4, 2, 2, "F");
card(rightX, 107, rightW, 48); title(fa ? "محصولات پرفروش" : "Top products", rightX, 107, rightW); products.slice(0, 3).forEach((product, index) => { const y = 123 + index * 10; document.setFillColor(244, 238, 233); document.circle(fa ? rightX + rightW - 7 : rightX + 7, y - 1, 3.5, "F"); text(String(index + 1), fa ? rightX + rightW - 7 : rightX + 7, y + .5, 6, [111, 82, 62], "center"); text(fa ? translateFa(product.name) : product.name, fa ? rightX + rightW - 13 : rightX + 13, y, 6.5, [67, 56, 48]); text(formatAnalyticsRevenue(product.revenue), fa ? rightX + 4 : rightX + rightW - 4, y, 6.2, [111, 82, 62], fa ? "left" : "right"); });
    card(rightX, 160, rightW, 33); title(fa ? "وضعیت موجودی" : "Inventory", rightX, 160, rightW); const stocks = [[fa ? "موجود" : "In stock", inventory.inStock, [92, 126, 99]], [fa ? "کم‌موجود" : "Low stock", inventory.lowStock, [181, 137, 75]], [fa ? "ناموجود" : "Out of stock", inventory.outOfStock, [161, 89, 82]]] as const; stocks.forEach(([label, value, color], index) => { const x = rightX + 6 + index * ((rightW - 12) / 3); document.setFillColor(color[0], color[1], color[2]); document.circle(x + 3, 177, 2, "F"); text(String(value), x + 8, 179, 8.5, [52, 43, 37], "left"); text(label, x + 3, 188, 5.8, [126, 115, 106], "left"); });
    const url = URL.createObjectURL(document.output("blob"));
    const link = window.document.createElement("a"); link.href = url; link.download = `madar-report-${new Date().toISOString().slice(0, 10)}-${range.replace(" ", "-")}.pdf`;
    window.document.body.append(link); link.click(); link.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (reason) { setDashboardError(adminLanguage === "fa" ? "ساخت گزارش PDF ناموفق بود. دوباره تلاش کنید." : "PDF report generation failed. Please try again."); console.error("PDF report generation failed", reason); }
  };

  return (
    <div className="admin-app">
      <aside className={`admin-sidebar ${sidebarOpen ? "is-open" : ""}`}>
        <a className="admin-brand" href="/" aria-label="Return to Madar Style store">
          <span className="admin-brand-dress" aria-hidden="true">
            <svg viewBox="0 0 64 72"><path d="M27 6c1.5 4 3 6 5 6s3.5-2 5-6c2 4 5 6 10 8l-7 10c-1 4-1 7 1 11l13 30c-13-3-31-3-44 0l13-30c2-4 2-7 1-11l-7-10c5-2 8-4 10-8Z" /><path d="m17 14 7 10c3 3 13 3 16 0l7-10M24 28h16M27 31 19 60M37 31l8 29M14 64c11-3 25-3 36 0" /><path className="admin-logo-shine" d="M27 6c1.5 4 3 6 5 6s3.5-2 5-6c2 4 5 6 10 8l-7 10c-1 4-1 7 1 11l13 30c-13-3-31-3-44 0l13-30c2-4 2-7 1-11l-7-10c5-2 8-4 10-8Z" /><path className="admin-logo-shine admin-logo-shine-detail" d="m17 14 7 10c3 3 13 3 16 0l7-10M24 28h16M27 31 19 60M37 31l8 29M14 64c11-3 25-3 36 0" /></svg>
          </span>
          <span><strong>MADAR</strong><small>STYLE</small></span>
        </a>

        <nav className="admin-nav" aria-label="Admin navigation">
          <p>WORKSPACE</p>
          {navItems.map((item) => (
            <button className={activeNav === item.label ? "active" : ""} onClick={() => { setActiveNav(item.label); setSidebarOpen(false); }} key={item.label}>
              <Icon name={item.icon} /><span>{item.label}</span>{item.count && <small>{item.count}</small>}
            </button>
          ))}
          <p className="admin-nav-management">MANAGEMENT</p>
          <button onClick={() => setActiveNav("Settings")} className={activeNav === "Settings" ? "active" : ""}><Icon name="settings" /><span>Settings</span></button>
        </nav>

        <a className="admin-sidebar-card" href="/" target="_blank" rel="noreferrer"><span>View store</span><Icon name="arrow" /></a>

      </aside>
      {sidebarOpen && <button className="admin-sidebar-overlay" onClick={() => setSidebarOpen(false)} aria-label="Close navigation" />}

      <main className="admin-main">
        <header className="admin-header">
          <button className="admin-menu-button" onClick={() => setSidebarOpen(true)} aria-label="Open navigation"><Icon name="menu" /></button>
          <div className="admin-header-actions">
            <div className="admin-language-date">{languageToggle}<span className="admin-date" data-no-translate>{new Date().toLocaleDateString(adminLanguage === "fa" ? "fa-IR" : "en-US", { weekday: "long", month: "long", day: "numeric" })}</span></div>
            <div ref={headerProfileRef} className={`admin-header-profile ${headerProfileOpen ? "is-open" : ""}`}><button className="admin-header-avatar" type="button" aria-label="Profile options" aria-expanded={headerProfileOpen} onClick={() => setHeaderProfileOpen((open) => !open)}><Icon name="user" /></button>{headerProfileOpen && <div className="admin-header-profile-menu"><div className="admin-header-profile-identity" data-no-translate><span className="admin-header-profile-icon"><Icon name="user" /></span><div><strong>{adminDisplayName(adminUser, adminLanguage)}</strong><small>{adminUser.email}</small><em><i />{adminLanguage === "fa" ? "آنلاین" : "Online"}</em></div></div><button type="button" onClick={() => { setActiveNav("Settings"); setHeaderProfileOpen(false); }}><Icon name="settings" /><span>Store settings</span></button><button className="logout" type="button" onClick={async () => { setHeaderProfileOpen(false); try { await fetch(`${API_URL}/auth/logout`, { method: "POST", headers: { Authorization: `Bearer ${token}` } }); } finally { clearAdminSession(); } }}><Icon name="arrow" /><span>Sign out</span></button></div>}</div>
          </div>
        </header>

        <div className={`admin-content${activeNav === "Overview" ? " admin-overview-content" : ""}`}>
          {activeNav === "Overview" ? <>
            {dashboardError && <div className="admin-feedback error admin-dismissible-feedback" role="alert"><span>{dashboardError}</span><button type="button" onClick={() => setDashboardError("")} aria-label="Dismiss error"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17" /></svg></button></div>}
            <section className="admin-welcome">
              <div><h1>Good afternoon</h1><span>Here’s what’s happening with Madar Style today.</span></div>
              <div className="admin-welcome-actions"><button className="admin-report-export" onClick={exportReport}>{adminLanguage === "fa" ? "دریافت گزارش" : "Export report"}</button><button className="primary" onClick={() => setActiveNav("Products")}>{adminLanguage === "fa" ? "+ افزودن محصول" : "+ Add product"}</button></div>
            </section>

            <section className="admin-metrics" aria-label="Store metrics">
              <article><span className="metric-icon sales"><Icon name="chart" /></span><div><p>Total revenue</p><h2>{adminLanguage === "fa" ? `${(metrics.revenue * 100000).toLocaleString("fa-IR")} تومان` : `$${metrics.revenue.toLocaleString()}`}</h2><em data-no-translate>{adminLanguage === "fa" ? `${rangeDays.toLocaleString("fa-IR")} روز گذشته` : `last ${rangeDays} days`}</em></div></article>
              <article><span className="metric-icon orders"><Icon name="bag" /></span><div><p>Orders</p><h2>{metrics.orders.toLocaleString()}</h2><em data-no-translate>{adminLanguage === "fa" ? `${rangeDays.toLocaleString("fa-IR")} روز گذشته` : `last ${rangeDays} days`}</em></div></article>
              <article><span className="metric-icon customers"><Icon name="users" /></span><div><p>Customers</p><h2>{metrics.customers.toLocaleString()}</h2><em>Active</em></div></article>
              <article><span className="metric-icon conversion"><Icon name="tag" /></span><div><p>Conversion rate</p><h2 className="admin-percentage-value" dir="ltr">%{metrics.conversionRate}</h2><em data-no-translate>{adminLanguage === "fa" ? `${rangeDays.toLocaleString("fa-IR")} روز گذشته` : `last ${rangeDays} days`}</em></div></article>
            </section>

            <section className="admin-lower-grid">
              <article className="admin-card admin-orders-card">
                <div className="admin-card-heading"><div><p>LATEST ACTIVITY</p><h2>Recent orders</h2></div><button className="admin-view-all" onClick={() => setActiveNav("Orders")}>View all orders <Icon name="arrow" /></button></div>
<div className="admin-table-wrap"><table><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>PRODUCT</th><th>TOTAL</th><th>STATUS</th></tr></thead><tbody>{orders.map((order) => <tr key={order.id}><td><strong><OrderCode value={order.id} /></strong></td><td><span className="customer-cell"><i aria-hidden="true"><Icon name="user" /></i>{order.customer}</span></td><td>{order.item}</td><td><strong>{order.total}</strong></td><td><span className={`order-status ${order.tone}`}><i />{order.status}</span></td></tr>)}</tbody></table></div>
              </article>

              <article className="admin-card admin-products-card">
                <div className="admin-card-heading"><div><p>TOP PRODUCTS</p><h2>Best sellers</h2></div><button>•••</button></div>
<div className="admin-product-list">{products.map((product, index) => <div className="admin-product" key={product.name}><span className={`product-rank ${product.color}`}>{adminLanguage === "fa" ? (index + 1).toLocaleString("fa-IR") : index + 1}</span><span><strong>{product.name}</strong><small>{adminLanguage === "fa" ? `${product.sales.toLocaleString("fa-IR")} عدد فروخته‌شده` : `${product.sales} sold`}</small></span><b data-no-translate>{formatAnalyticsRevenue(product.revenue)}</b></div>)}</div>
                <a className="admin-products-link" href="#products" onClick={(event) => { event.preventDefault(); setActiveNav("Products"); }}>View product analytics <Icon name="arrow" /></a>
              </article>
            </section>

            <section className="admin-insights">
              <article className="admin-card inventory-card"><div className="admin-card-heading"><div><h2>Stock health</h2></div><span className="stock-score">Live inventory</span></div><div className="inventory-bar"><i className="healthy" /><i className="low" /><i className="out" /></div><div className="inventory-legend"><span><i className="healthy" />In stock <strong>{inventory.inStock}</strong></span><span><i className="low" />Low stock <strong>{inventory.lowStock}</strong></span><span><i className="out" />Out of stock <strong>{inventory.outOfStock}</strong></span></div></article>
            </section>
          </> : activeNav === "Analytics" ? <>
            {dashboardError && <div className="admin-feedback error admin-dismissible-feedback" role="alert"><span>{dashboardError}</span><button type="button" onClick={() => setDashboardError("")} aria-label="Dismiss error"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17" /></svg></button></div>}
            <section className="admin-welcome admin-analytics-welcome">
              <div><p>ANALYTICS</p><h1>Sales analytics</h1><span>Track revenue, orders, customers, and conversion performance.</span></div>
              <div className="admin-welcome-actions"><button className="admin-report-export" onClick={exportReport}>{adminLanguage === "fa" ? "دریافت گزارش" : "Export report"}</button></div>
            </section>
            <section className="admin-dashboard-grid">
              <article className="admin-card admin-revenue-card">
                <div className="admin-card-heading"><div><h2>Sales performance</h2></div><AnalyticsRangeDropdown value={range} onChange={setRange} /></div>
                <div className="admin-chart-summary"><strong data-no-translate>{formatAnalyticsRevenue(metrics.revenue)}</strong><span>Net sales</span></div>
                <div className="admin-revenue-periods" role="img" aria-label="Revenue chart">{analyticsPeriods.map((period, index) => <div className={index === analyticsPeriods.length - 1 ? "is-current" : ""} key={`${period.label}-${index}`}><span className="admin-period-date">{period.label}</span><span className="admin-period-track"><i style={{ "--period-width": `${Math.max(period.revenue ? 8 : 1.5, (period.revenue / analyticsPeriodMax) * 100)}%` } as React.CSSProperties} /></span><strong>{formatAnalyticsRevenue(period.revenue)}</strong></div>)}</div>
              </article>
              <article className="admin-card admin-goal-card"><div className="admin-card-heading"><div><h2>Revenue target</h2></div><button type="button" className="admin-goal-edit" onClick={openGoalEditor}>{adminLanguage === "fa" ? "تنظیم هدف" : "Set target"}</button></div>{goalEditing && <div className="admin-goal-editor-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setGoalEditing(false); }}><form className="admin-goal-editor" role="dialog" aria-modal="true" aria-labelledby="admin-goal-editor-title" onSubmit={saveRevenueGoal}><header><div><small>{adminLanguage === "fa" ? "هدف درآمد" : "REVENUE GOAL"}</small><h2 id="admin-goal-editor-title">{adminLanguage === "fa" ? "تنظیم هدف ماهیانه" : "Set monthly target"}</h2><p>{adminLanguage === "fa" ? "مبلغ موردنظر برای هدف فروش ماه را وارد کنید." : "Enter the revenue target for this month."}</p></div><button type="button" aria-label={adminLanguage === "fa" ? "بستن" : "Close"} onClick={() => setGoalEditing(false)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button></header><label><span>{adminLanguage === "fa" ? "مبلغ هدف ماهیانه" : "Monthly revenue target"}</span><div><input type="text" inputMode="numeric" value={goalDraft} onChange={(event) => setGoalDraft(formatGoalDraft(event.target.value))} autoFocus /><small>{adminLanguage === "fa" ? "تومان" : "USD"}</small><span className="admin-goal-steppers"><button type="button" aria-label={adminLanguage === "fa" ? "افزایش مبلغ" : "Increase amount"} onClick={() => adjustGoalDraft(1)}><svg viewBox="0 0 12 8" aria-hidden="true"><path d="m2 6 4-4 4 4" /></svg></button><button type="button" aria-label={adminLanguage === "fa" ? "کاهش مبلغ" : "Decrease amount"} onClick={() => adjustGoalDraft(-1)}><svg viewBox="0 0 12 8" aria-hidden="true"><path d="m2 2 4 4 4-4" /></svg></button></span></div></label><footer><button type="button" onClick={() => setGoalEditing(false)}>{adminLanguage === "fa" ? "انصراف" : "Cancel"}</button><button type="submit" className="primary">{adminLanguage === "fa" ? "ذخیره هدف" : "Save target"}</button></footer></form></div>}<div className="goal-ring" style={{ "--goal": `${goalPercent}%` } as React.CSSProperties}><div><strong>{goalPercent}%</strong><span>completed</span></div></div><p className="goal-copy">{adminLanguage === "fa" ? <>شما به <strong>{(metrics.revenue * 100000).toLocaleString("fa-IR")} تومان</strong> از هدف <strong>{(revenueGoal * 100000).toLocaleString("fa-IR")} تومان</strong> خود رسیده‌اید.</> : <>You’ve reached <strong>${metrics.revenue.toLocaleString()}</strong> of your <strong>${revenueGoal.toLocaleString()}</strong> goal.</>}</p><div className="goal-footer"><span><i />Achieved <strong>{adminLanguage === "fa" ? `${(metrics.revenue * 100000).toLocaleString("fa-IR")} تومان` : `$${metrics.revenue.toLocaleString()}`}</strong></span><span><i />Remaining <strong>{adminLanguage === "fa" ? `${(Math.max(0, revenueGoal - metrics.revenue) * 100000).toLocaleString("fa-IR")} تومان` : `$${Math.max(0, revenueGoal - metrics.revenue).toLocaleString()}`}</strong></span></div></article>
            </section>
          </> : activeNav === "Settings" ? <section className="admin-resource-page"><header><div><h1>Admin account settings</h1><span>Admin API requests are protected by a server-side session and role verification.</span></div><button className="primary" onClick={async () => { try { await fetch(`${API_URL}/auth/logout`, { method: "POST", headers: { Authorization: `Bearer ${token}` } }); } finally { clearAdminSession(); } }}>Sign out</button></header><div className="admin-settings-card"><div className="admin-resource-table admin-accounts-table"><table><thead><tr><th>Name</th><th>Role</th><th>Email</th><th>Status</th><th>Password</th><th>Actions</th></tr></thead><tbody>{administrators.map((administrator) => <tr key={administrator.id}><td><strong>{adminDisplayName(administrator, adminLanguage)}</strong></td><td>{administrator.role}</td><td {...(administrator.id === adminUser.id ? { "data-current-admin-email": true } : {})}>{administrator.email}</td><td><span className={`admin-account-active ${!administrator.isOnline ? "inactive" : ""}`}><i />{administrator.isOnline ? "ONLINE" : "OFFLINE"}</span></td><td>{administrator.id === adminUser.id ? <><button className="admin-password-edit" type="button" onClick={() => { setPasswordEditing(true); setPasswordMessage(""); }}>Change password</button>{passwordEditing && <form className="admin-password-form" onSubmit={async (event) => { event.preventDefault(); setPasswordMessage(""); const form = new FormData(event.currentTarget); if (form.get("newPassword") !== form.get("confirmPassword")) { setPasswordMessage("Passwords do not match."); return; } const response = await fetch(`${API_URL}/admin/account/password`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ currentPassword: form.get("currentPassword"), newPassword: form.get("newPassword") }) }); const data = await response.json(); if (!response.ok) { setPasswordMessage(data.error ?? "Password update failed."); return; } setPasswordMessage("Password updated successfully."); setPasswordEditing(false); }}><input type="password" name="currentPassword" placeholder="Current password" autoComplete="current-password" minLength={4} required /><input type="password" name="newPassword" placeholder="New password" autoComplete="new-password" minLength={8} required /><input type="password" name="confirmPassword" placeholder="Confirm new password" autoComplete="new-password" minLength={8} required /><button type="button" onClick={() => { setPasswordEditing(false); setPasswordMessage(""); }}>Cancel</button><button type="submit">Save password</button></form>}</> : "—"}</td><td>{adminUser.role === "ADMIN" && administrator.id !== adminUser.id ? <button className="admin-account-delete" type="button" onClick={async () => { const name = adminDisplayName(administrator, adminLanguage); if (!window.confirm(adminLanguage === "fa" ? `آیا از حذف مدیر «${name}» مطمئن هستید؟` : `Delete administrator “${name}”?`)) return; setPasswordMessage(""); try { const response = await fetch(`${API_URL}/admin/accounts/${administrator.id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } }); const data = response.status === 204 ? null : await response.json().catch(() => null) as { error?: string; } | null; if (!response.ok) throw new Error(data?.error ?? "Administrator deletion failed."); setAdministrators((current) => current.filter((item) => item.id !== administrator.id)); setPasswordMessage(adminLanguage === "fa" ? "حساب مدیر با موفقیت حذف شد." : "Administrator deleted successfully."); } catch (reason) { setPasswordMessage(reason instanceof Error ? reason.message : "Administrator deletion failed."); } }}>Delete</button> : "—"}</td></tr>)}</tbody></table>{!administrators.length && <div className="admin-empty-state">No administrator accounts found.</div>}</div>{passwordMessage && <p className={`admin-password-message ${passwordMessage.includes("successfully") || passwordMessage.includes("موفقیت") ? "success" : "error"}`} role="status">{passwordMessage}</p>}</div></section> : <AdminManagement key={`${activeNav}:${managementSearch}:${adminLanguage}`} section={activeNav} token={token} onUnauthorized={clearAdminSession} language={adminLanguage} initialSearch={["Products", "Customers", "Orders"].includes(activeNav) ? managementSearch : ""} />}
        </div>
      </main>
    </div>
  );
}
