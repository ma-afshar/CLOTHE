/* eslint-disable no-irregular-whitespace */
import { useEffect, useMemo, useRef, useState } from "react";

const API_URL = (import.meta.env.VITE_API_URL ?? "/api").replace(/\/$/, "");
type Product = { id: string; name: string; brand?: string; images?: Array<{ url: string }> };
type HomeSection = { id: string; key: string; eyebrow: string | null; title: string; description: string | null; imageUrl: string | null; ctaLabel: string | null; ctaUrl: string | null; isActive: boolean; metadata?: { mobileImageUrl?: string | null; titleFaEncoded?: string; eyebrowFaEncoded?: string; descriptionFaEncoded?: string; ctaLabelFaEncoded?: string; ctaUrlFaEncoded?: string } | null };
type Placement = { id: string; section: "WEEKLY_EDIT" | "BEST_SELLER"; position: number; isActive: boolean; product: Product };
type HomeData = { sections: HomeSection[]; placements: Placement[]; products: Product[] };

const readImage = (file: File) => new Promise<string>((resolve, reject) => {
  if (file.size > 4 * 1024 * 1024) return reject(new Error("Image must be smaller than 4 MB."));
  const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(new Error("Could not read image.")); reader.readAsDataURL(file);
});

export default function HomepageManager({ token, onUnauthorized, language }: { token: string; onUnauthorized: () => void; language: "fa" | "en" }) {
  const fa = language === "fa";
  const [data, setData] = useState<HomeData>({ sections: [], placements: [], products: [] });
  const [editing, setEditing] = useState<HomeSection | null>(null);
  const [productSlot, setProductSlot] = useState<Placement["section"] | null>(null);
  const [placementTarget, setPlacementTarget] = useState<{ slot: Placement["section"]; index: number } | null>(null);
  const linkOptions = fa ? [["#home", "بالای صفحه"], ["#shop-categories", "دسته‌بندی‌ها"], ["/shop/men", "صفحه فروشگاه"], ["#weekly-edit", "منتخب هفته"], ["#signature-collection", "کالکشن ویژه"], ["#best-sellers", "پرفروش‌ها"], ["#join", "عضویت"], ["/login", "صفحه ورود"]] : [["#home", "Home"], ["#shop-categories", "Categories"], ["/shop/men", "Shop page"], ["#weekly-edit", "Weekly Edit"], ["#signature-collection", "Signature Collection"], ["#best-sellers", "Best Sellers"], ["#join", "Membership"], ["/login", "Login page"]];
  const previewRef = useRef<HTMLIFrameElement>(null);
  const previewStageRef = useRef<HTMLDivElement>(null);
  const [draftImage, setDraftImage] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const request = async <T,>(path: string, options: RequestInit = {}) => {
    const response = await fetch(`${API_URL}/admin${path}`, { ...options, headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...options.headers } });
    const body = response.status === 204 ? null : await response.json().catch(() => null);
    if ([401, 403].includes(response.status)) onUnauthorized();
    if (!response.ok) throw new Error(body?.error ?? "Request failed.");
    return body as T;
  };
  const load = async () => {
    try {
      const homepage = await request<HomeData>("/homepage");
      setData(homepage);
      setError("");
      return homepage;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load homepage.");
      throw reason;
    } finally { setLoading(false); }
  };
  useEffect(() => { void load().catch(() => undefined); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  useEffect(() => {
    document.body.classList.toggle("admin-editing-announcement", editing?.key === "announcement");
    document.body.classList.toggle("admin-editing-hero", editing?.key === "hero");
    return () => { document.body.classList.remove("admin-editing-announcement"); document.body.classList.remove("admin-editing-hero"); };
  }, [editing]);
  useEffect(() => {
    if (!editing) return;
    const timer = window.setTimeout(() => {
      const input = document.querySelector<HTMLInputElement>('.visual-editor-panel input[name="ctaUrl"]');
      if (!input) return;
      const select = document.createElement("select"); select.name = "ctaUrl"; select.dir = "ltr";
      linkOptions.forEach(([value, label]) => select.add(new Option(label, value)));
      if (input.value && !linkOptions.some(([value]) => value === input.value)) select.add(new Option(input.value, input.value));
      select.value = input.value || "#home"; input.replaceWith(select);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [editing, fa]); // eslint-disable-line react-hooks/exhaustive-deps
  const sections = useMemo(() => Object.fromEntries(data.sections.map((section) => [section.key, section])) as Record<string, HomeSection>, [data.sections]);
  const productsFor = (slot: Placement["section"]) => data.placements.filter((item) => item.section === slot).sort((a, b) => a.position - b.position);
  const openSection = (section?: HomeSection) => { if (!section) return; let title = section.title; let eyebrow = section.eyebrow; let description = section.description; let ctaLabel = section.ctaLabel; let ctaUrl = section.ctaUrl; if (fa) { if (section.metadata?.titleFaEncoded) { try { title = decodeURIComponent(section.metadata.titleFaEncoded); } catch { /* keep default */ } } if (section.metadata?.eyebrowFaEncoded) { try { eyebrow = decodeURIComponent(section.metadata.eyebrowFaEncoded); } catch { /* keep default */ } } if (section.metadata?.descriptionFaEncoded) { try { description = decodeURIComponent(section.metadata.descriptionFaEncoded); } catch { /* keep default */ } } if (section.metadata?.ctaLabelFaEncoded) { try { ctaLabel = decodeURIComponent(section.metadata.ctaLabelFaEncoded); } catch { /* keep default */ } } if (section.metadata?.ctaUrlFaEncoded) { try { ctaUrl = decodeURIComponent(section.metadata.ctaUrlFaEncoded); } catch { /* keep default */ } } } setEditing({ ...section, title, eyebrow, description, ctaLabel, ctaUrl }); setDraftImage(section.imageUrl ?? ""); setProductSlot(null); };
  const saveSection = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); if (!editing) return; const form = new FormData(event.currentTarget);
    const title = String(form.get("title") ?? "").trim();
    try {
      await request<HomeSection>(`/homepage/sections/${editing.id}`, { method: "PUT", body: JSON.stringify({
        ...(fa ? { titleFa: title } : { title }),
        ...(fa ? { eyebrowFa: form.get("eyebrow") || "", descriptionFa: form.get("description") || "" } : { eyebrow: form.get("eyebrow") || null, description: form.get("description") || null }),
        imageUrl: draftImage || null,
        mobileImageUrl: form.get("mobileImageUrl") || null,
        ...(fa ? { ctaLabelFa: form.get("ctaLabel") || "" } : { ctaLabel: form.get("ctaLabel") || null }),
        ...(fa ? { ctaUrlFa: form.get("ctaUrl") || "" } : { ctaUrl: form.get("ctaUrl") || null }),
        isActive: form.get("isActive") === "on",
      }) });
      await load();
      const updatedAt = String(Date.now());
      localStorage.setItem("madar-homepage-updated", updatedAt);
      previewRef.current?.contentWindow?.postMessage({ type: "homepage-updated" }, window.location.origin);
      if (previewRef.current) previewRef.current.src = `/?admin-preview=1&updated=${updatedAt}`;
      setEditing(null);
      setNotice(fa ? "تغییرات ذخیره شد." : "Changes saved.");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Save failed."); }
  };
  const toggleProduct = async (slot: Placement["section"], product: Product) => {
    if (placementTarget) { await replacePlacement(placementTarget, product); return; }
    const current = data.placements.find((item) => item.section === slot && item.product.id === product.id);
    try { if (current) await request(`/homepage/placements/${current.id}`, { method: "DELETE" }); else await request("/homepage/placements", { method: "POST", body: JSON.stringify({ productId: product.id, section: slot, position: productsFor(slot).length, isActive: true }) }); await load(); } catch (reason) { setError(reason instanceof Error ? reason.message : "Update failed."); }
  };
  const replacePlacement = async (target: { slot: Placement["section"]; index: number }, product: Product) => {
    const current = productsFor(target.slot)[target.index];
    if (current?.product.id === product.id) { setPlacementTarget(null); setProductSlot(null); return; }
    try {
      if (current) await request(`/homepage/placements/${current.id}`, { method: "DELETE" });
      await request("/homepage/placements", { method: "POST", body: JSON.stringify({ productId: product.id, section: target.slot, position: target.index, isActive: true }) });
      setPlacementTarget(null); setProductSlot(null); setNotice(fa ? "همین کارت با موفقیت تغییر کرد." : "This card was updated."); await load();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Update failed."); }
  };
  const preparePreview = () => {
    const frame = previewRef.current; const doc = frame?.contentDocument;
    if (!frame || !doc) return;
    const contentDirection = frame.contentWindow?.getComputedStyle(doc.body).direction ?? "ltr";
    frame.dir = "ltr";
    doc.documentElement.style.direction = "ltr";
    doc.body.style.setProperty("direction", "ltr", "important");
    doc.getElementById("root")?.style.setProperty("direction", contentDirection, "important");
    const label = fa ? "ویرایش همین مورد" : "Edit this item";
    const bind = (selector: string, action: (index: number) => void) => doc.querySelectorAll<HTMLElement>(selector).forEach((element, index) => {
      element.classList.add("admin-live-editable"); element.dataset.adminEditLabel = label;
      element.addEventListener("click", (event) => { event.preventDefault(); event.stopPropagation(); action(index); }, true);
    });
    const style = doc.createElement("style");
    style.textContent = `.admin-live-editable{position:relative!important;cursor:pointer!important;outline:0 solid transparent;transition:outline-color .18s,filter .18s}.admin-live-editable:hover{outline:3px solid #b8875f!important;outline-offset:-3px;filter:brightness(.94)}.admin-live-editable:after{content:attr(data-admin-edit-label);position:absolute;z-index:9999;top:14px;right:14px;padding:8px 12px;border-radius:999px;background:rgba(255,255,255,.96);color:#6f4e35;font:600 11px Arial,sans-serif;box-shadow:0 5px 18px rgba(32,24,18,.2);opacity:0;pointer-events:none;transition:opacity .18s}.admin-live-editable:hover:after{opacity:1}.admin-announcement-mock{height:38px!important;background:#eee8e2!important;border-bottom:1px solid #d8cfc7!important;overflow:hidden}.admin-announcement-mock .announcement-inner{opacity:0!important}.admin-announcement-mock:before{content:"";position:absolute;top:50%;left:5.5%;width:30%;height:8px;border-radius:999px;background:#cfc5bc;box-shadow:0 0 0 1px rgba(90,72,58,.04);transform:translateY(-50%)}.admin-announcement-mock:after{content:"";position:absolute;top:50%;right:5.5%;width:54px;height:16px;border:1px solid #c8bdb4;border-radius:999px;background:linear-gradient(90deg,#d2c8bf 0 28%,transparent 28% 43%,#d2c8bf 43% 72%,transparent 72%);opacity:1;transform:translateY(-50%)}.admin-announcement-mock.admin-live-editable:hover:after{opacity:1}`;
    style.textContent += `.admin-announcement-mock .announcement-inner{opacity:1!important;padding-inline:5.5%!important}.admin-announcement-mock .shipping-message{position:relative!important;padding:6px 28px 6px 10px!important;border-radius:999px!important;color:#4e4640!important;font-size:11px!important;font-weight:600!important;letter-spacing:.2px!important;transition:background .15s ease,box-shadow .15s ease!important}.admin-announcement-mock .shipping-message:after{content:"✎"!important;position:absolute!important;top:50%!important;right:9px!important;color:#806956!important;font:600 12px/1 Arial,sans-serif!important;opacity:.38!important;transform:translateY(-50%)!important;transition:opacity .15s ease,transform .15s ease!important}.admin-announcement-mock .store-preferences{display:flex!important}.admin-announcement-mock .preference-button{color:#514943!important}.admin-announcement-mock.admin-live-editable:hover{outline:0!important;filter:none!important;background:#eee8e2!important;box-shadow:none!important}.admin-announcement-mock:hover .shipping-message{background:rgba(255,255,255,.72)!important;box-shadow:0 2px 9px rgba(65,49,38,.09)!important}.admin-announcement-mock:hover .shipping-message:after{opacity:1!important;transform:translateY(-50%) rotate(-8deg)!important}.admin-fa .admin-announcement-mock .shipping-message{padding:6px 10px 6px 28px!important}.admin-fa .admin-announcement-mock .shipping-message:after{right:auto!important;left:9px!important}.admin-announcement-mock:before,.admin-announcement-mock:after{display:none!important}`;
    style.textContent += `.admin-announcement-mock .shipping-message,.admin-fa .admin-announcement-mock .shipping-message{padding:5px 10px!important;border:2px solid transparent!important;border-radius:7px!important;background:transparent!important;box-shadow:none!important}.admin-announcement-mock .shipping-message:after{display:none!important}.admin-announcement-mock:hover .shipping-message{border-color:#b8875f!important;background:transparent!important;box-shadow:none!important}`;
    style.textContent += `.admin-announcement-mock .shipping-message,.admin-fa .admin-announcement-mock .shipping-message{border-color:#b8875f!important;transition:background-color .16s ease,color .16s ease,border-color .16s ease!important}.admin-announcement-mock:hover .shipping-message{background:#b8875f!important;color:#fff!important}`;
    style.textContent += `.admin-header-mock{position:relative!important;height:80px!important;border-top:0!important;border-bottom:1px solid #d9d1ca!important;background:#f3efea!important;box-shadow:none!important;overflow:hidden!important;cursor:default!important}.admin-header-mock .header-inner{opacity:0!important;pointer-events:none!important}.admin-header-mock:before{content:""!important;position:absolute!important;top:50%!important;left:5.5%!important;width:68px!important;height:42px!important;border:1px solid #c9c0b8!important;border-radius:8px!important;background:linear-gradient(#cec5bd,#cec5bd) center 10px/30px 5px no-repeat,linear-gradient(#d9d1ca,#d9d1ca) center 22px/42px 4px no-repeat,linear-gradient(#ded7d1,#ded7d1) center 31px/26px 3px no-repeat!important;transform:translateY(-50%)!important}.admin-header-mock:after{content:""!important;position:absolute!important;inset:0!important;background:linear-gradient(#d1c8c0,#d1c8c0) 23% 50%/42px 7px no-repeat,linear-gradient(#d1c8c0,#d1c8c0) 31% 50%/54px 7px no-repeat,linear-gradient(#d1c8c0,#d1c8c0) 40% 50%/46px 7px no-repeat,linear-gradient(#d1c8c0,#d1c8c0) 49% 50%/58px 7px no-repeat,linear-gradient(#fff,#fff) 76% 50%/210px 34px no-repeat,radial-gradient(circle,#c9c0b8 0 6px,transparent 7px) 92% 50%/24px 24px no-repeat,radial-gradient(circle,#c9c0b8 0 6px,transparent 7px) 96% 50%/24px 24px no-repeat!important;pointer-events:none!important}`;
    style.textContent += `.admin-header-mock{background:#f8f4ef!important;box-shadow:0 2px 2px rgba(41,36,33,.08)!important;overflow:visible!important}.admin-header-mock .header-inner{opacity:1!important;pointer-events:none!important;user-select:none!important}.admin-header-mock:before,.admin-header-mock:after{display:none!important}.admin-header-mock .category-nav a,.admin-header-mock .brand,.admin-header-mock .header-actions{cursor:default!important}.admin-header-mock .search-box{background:#fff!important}.admin-header-mock .search-box input{pointer-events:none!important}.admin-header-mock .brand-mark-shining>span,.admin-header-mock .brand-mark-shining>small{animation:none!important;color:inherit!important;background:none!important}`;
    style.textContent += `.admin-hero-mock .hero-slide-dots{pointer-events:none!important}.admin-hero-mock .hero-live-square,.admin-hero-mock .hero-brand-letter:after{animation-play-state:paused!important}.admin-hero-field{border:2px solid #b8875f!important;border-radius:7px!important;padding:6px 10px!important;cursor:pointer!important;transition:background-color .16s ease,box-shadow .16s ease!important}.admin-hero-field:hover{background:rgba(184,135,95,.82)!important;box-shadow:0 5px 18px rgba(44,29,19,.18)!important}.admin-hero-field:after{display:none!important}.admin-hero-mock .hero-brand-title.admin-hero-field{inset-inline:3.2vw!important;padding:10px 14px!important}.admin-hero-image-control{position:absolute!important;z-index:20!important;top:22px!important;left:22px!important;min-height:34px!important;padding:0 13px!important;border:2px solid #b8875f!important;border-radius:7px!important;background:rgba(23,18,15,.55)!important;color:#fff!important;font:600 10px/1 ${fa ? "IRANYekanX,Tahoma,Arial" : "Arial,sans-serif"}!important;cursor:pointer!important;backdrop-filter:blur(7px)!important;transition:background-color .16s ease!important}.admin-hero-image-control:hover{background:#b8875f!important}.admin-hero-image-control:after{display:none!important}`;
    style.textContent += `.admin-hero-field.admin-live-editable:hover,.admin-hero-image-control.admin-live-editable:hover{outline:0!important;filter:none!important}`;
    doc.head.appendChild(style);
    doc.querySelector(".announcement-bar")?.classList.add("admin-announcement-mock");
    doc.querySelector(".main-header")?.classList.add("admin-header-mock");
    const hero = doc.querySelector<HTMLElement>(".hero");
    hero?.classList.add("admin-hero-mock");
    if (hero && !hero.querySelector(".admin-hero-image-control")) {
      const imageControl = doc.createElement("button");
      imageControl.type = "button";
      imageControl.className = "admin-hero-image-control";
      imageControl.textContent = fa ? "ویرایش تصویر هیرو" : "Edit hero image";
      hero.appendChild(imageControl);
    }
    [".hero-brand-title", ".hero-eyebrow", ".hero-description", ".hero-primary"].forEach((selector) => doc.querySelector(selector)?.classList.add("admin-hero-field"));
    bind(".admin-hero-image-control, .admin-hero-field", () => openSection(sections.hero));
    bind(".announcement-bar", () => openSection(sections.announcement));
    bind("#signature-collection", () => openSection(sections.signature));
    bind("#join", () => openSection(sections.membership));
    bind("#weekly-edit .edit-card", (index) => { setPlacementTarget({ slot: "WEEKLY_EDIT", index }); setProductSlot("WEEKLY_EDIT"); setEditing(null); });
    bind("#best-sellers .best-seller-card", (index) => { setPlacementTarget({ slot: "BEST_SELLER", index }); setProductSlot("BEST_SELLER"); setEditing(null); });
    const resize = () => {
      const stage = previewStageRef.current; if (!stage) return;
      const deviceWidth = window.innerWidth; const deviceHeight = window.innerHeight; const scale = stage.clientWidth / deviceWidth;
      frame.style.width = `${deviceWidth}px`; frame.style.height = `${deviceHeight}px`; frame.style.transform = `scale(${scale})`;
      stage.style.height = `${deviceHeight * scale}px`;
    };
    resize(); window.setTimeout(resize, 800); window.setTimeout(resize, 2200);
    const observer = new ResizeObserver(resize); if (previewStageRef.current) observer.observe(previewStageRef.current);
    window.addEventListener("resize", resize, { passive: true });
  };
  if (loading) return <div className="admin-resource-loading">Loading homepage…</div>;
  return <section className="admin-resource-page visual-home-manager"><header><div><p>LIVE EDITOR</p><h1>{fa ? "ویرایش دیداری صفحه اصلی" : "Visual homepage editor"}</h1><span>{fa ? "پیش‌نمایش دقیقاً با ابعاد پنجرهٔ لپ‌تاپ شما؛ روی هر بنر یا کارت محصول کلیک کنید." : "Preview matched to your laptop window; click any banner or product card."}</span></div><a className="primary admin-preview-link" href="/" target="_blank" rel="noreferrer">{fa ? "نمایش سایت" : "View website"} ↗</a></header>{error && <div className="admin-feedback error">{error}</div>}{notice && <div className="admin-feedback success">{notice}</div>}<div className="visual-home-shell visual-live-home-shell"><div className="visual-home-browser"><div className="visual-browser-bar"><i /><i /><i /></div><div ref={previewStageRef} className="visual-live-home-stage"><iframe ref={previewRef} className="visual-live-home-frame" src="/?admin-preview=1" title={fa ? "پیش‌نمایش صفحه اصلی" : "Homepage preview"} onLoad={preparePreview} /></div></div></div>
  {(editing || productSlot) && <div className="visual-editor-backdrop" onClick={(event) => { if (event.target === event.currentTarget) { setEditing(null); setProductSlot(null); } }}><aside className="visual-editor-panel">{editing ? <form onSubmit={(event) => void saveSection(event)}><header><div><small>{fa ? "ویرایش بخش" : "EDIT SECTION"}</small><h2>{editing.title}</h2></div><button type="button" onClick={() => setEditing(null)}>×</button></header><label className="visual-upload"><input type="file" accept="image/*" onChange={async (event) => { const file = event.target.files?.[0]; if (!file) return; try { setDraftImage(await readImage(file)); } catch (reason) { setError(reason instanceof Error ? reason.message : "Image failed."); } }} />{draftImage ? <img src={draftImage} alt="" /> : <span>＋</span>}<b>{fa ? "تغییر تصویر" : "Replace image"}</b><small>{fa ? "JPG، PNG یا WebP تا ۴ مگابایت" : "JPG, PNG or WebP up to 4 MB"}</small></label><div className="visual-editor-fields"><label><span>{fa ? "عنوان" : "Title"}</span><input name="title" defaultValue={editing.title} required /></label><label><span>{fa ? "عنوان کوچک" : "Label"}</span><input name="eyebrow" defaultValue={editing.eyebrow ?? ""} /></label><label><span>{fa ? "توضیحات" : "Description"}</span><textarea name="description" defaultValue={editing.description ?? ""} rows={3} /></label><div><label><span>{fa ? "متن دکمه" : "Button text"}</span><input name="ctaLabel" defaultValue={editing.ctaLabel ?? ""} /></label><label><span>{fa ? "لینک" : "Link"}</span><input name="ctaUrl" defaultValue={editing.ctaUrl ?? ""} dir="ltr" /></label></div>{editing.key === "hero" && <label><span>{fa ? "تصویر موبایل (URL)" : "Mobile image URL"}</span><input name="mobileImageUrl" defaultValue={editing.metadata?.mobileImageUrl ?? ""} dir="ltr" /></label>}<label className="visual-visible"><input type="checkbox" name="isActive" defaultChecked={editing.isActive} /><span>{fa ? "نمایش این بخش در سایت" : "Show this section on the website"}</span></label></div><footer><button type="button" onClick={() => setEditing(null)}>{fa ? "انصراف" : "Cancel"}</button><button className="primary">{fa ? "ذخیره تغییرات" : "Save changes"}</button></footer></form> : <><header><div><small>{productSlot}</small><h2>{fa ? "انتخاب محصولات" : "Choose products"}</h2></div><button type="button" onClick={() => setProductSlot(null)}>×</button></header><p className="visual-product-help">{fa ? "با کلیک روی محصول آن را به این بخش اضافه یا حذف کنید." : "Click a product to add or remove it from this section."}</p><div className="visual-product-picker">{data.products.map((product) => { const selected = data.placements.some((item) => item.section === productSlot && item.product.id === product.id); return <button className={selected ? "selected" : ""} type="button" onClick={() => void toggleProduct(productSlot!, product)} key={product.id}>{product.images?.[0]?.url ? <img src={product.images[0].url} alt="" /> : <i>M</i>}<span><strong>{product.name}</strong><small>{product.brand}</small></span><b>{selected ? "✓" : "+"}</b></button>; })}</div></>}</aside></div>}</section>;
}
