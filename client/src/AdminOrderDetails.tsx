import { useEffect, useId, useRef, useState } from "react";
import OrderCode from "./OrderCode";
import AdminSelect from "./AdminSelect";
import { formatOrderMoney, orderErrorText, orderStatusLabel, paymentStatusLabel, returnsStock, SHIPMENT_STATUSES, shipmentStatusLabel } from "./orderStatus";

export type AddressText = { firstName?: string; lastName?: string; country?: string; state?: string; city?: string; line1?: string; line2?: string };
export type ShippingAddress = AddressText & { phone?: string; postalCode?: string; fa?: AddressText };
export type OrderLine = { id: string; productName: string; variantName?: string | null; sku: string; quantity: number; unitPrice: string | number; total: string | number; product?: { nameFa?: string | null } | null };
export type OrderDetail = {
  id: string; number: string; status: string; paymentStatus: string; currency: string; email: string; placedAt: string;
  subtotal: string | number; discountTotal: string | number; shippingTotal: string | number; taxTotal: string | number; grandTotal: string | number;
  couponCode?: string | null; customerNote?: string | null; internalNote?: string | null; shippingAddress?: ShippingAddress | null;
  user?: { firstName: string; lastName: string; firstNameFa?: string | null; lastNameFa?: string | null } | null;
  items: OrderLine[];
  payments?: Array<{ id: string; provider: string; status: string; amount: string | number; currency: string; paidAt?: string | null }>;
  shipment?: { status: string; carrier?: string | null; trackingNumber?: string | null; trackingUrl?: string | null } | null;
};


export default function AdminOrderDetails({ orderId, language, request, onClose, onChanged }: {
  orderId: string;
  language: "fa" | "en";
  request: <T,>(path: string, options?: RequestInit) => Promise<T>;
  onClose: () => void;
  onChanged: () => void;
}) {
  const fa = language === "fa";
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loadError, setLoadError] = useState("");
  const [shipment, setShipment] = useState({ status: "PENDING", carrier: "", trackingNumber: "", trackingUrl: "" });
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<"" | "shipment" | "note">("");
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    dialog.current?.showModal();
    let alive = true;
    request<OrderDetail>(`/orders/${encodeURIComponent(orderId)}`).then((data) => {
      if (!alive) return;
      setOrder(data); setNote(data.internalNote ?? "");
      setShipment({ status: data.shipment?.status ?? "PENDING", carrier: data.shipment?.carrier ?? "", trackingNumber: data.shipment?.trackingNumber ?? "", trackingUrl: data.shipment?.trackingUrl ?? "" });
    }).catch((reason) => alive && setLoadError(orderErrorText(reason instanceof Error ? reason.message : "", language)));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  const run = async (kind: "shipment" | "note", action: () => Promise<unknown>, success: string) => {
    if (busy) return;
    setBusy(kind); setMessage(null);
    try { await action(); setMessage({ kind: "ok", text: success }); onChanged(); }
    catch (reason) { setMessage({ kind: "error", text: orderErrorText(reason instanceof Error ? reason.message : "", language) }); }
    finally { setBusy(""); }
  };

  const saveShipment = () => run("shipment", () => request(`/orders/${encodeURIComponent(orderId)}/shipment`, { method: "PUT", body: JSON.stringify({ status: shipment.status, carrier: shipment.carrier, trackingNumber: shipment.trackingNumber, trackingUrl: shipment.trackingUrl }) }), fa ? "اطلاعات ارسال ذخیره شد." : "Shipping details saved.");
  const saveNote = () => run("note", () => request(`/orders/${encodeURIComponent(orderId)}/note`, { method: "PATCH", body: JSON.stringify({ internalNote: note }) }), fa ? "یادداشت داخلی ذخیره شد." : "Internal note saved.");

  const raw = order?.shippingAddress ?? {};
  const text: AddressText = fa && raw.fa ? { ...raw, ...raw.fa } : raw;
  const recipient = [text.firstName, text.lastName].filter(Boolean).join(" ");
  const addressLines = [
    [text.line1, text.line2].filter(Boolean).join(fa ? "، " : ", "),
    [text.city, text.state].filter((part, index, all) => part && all.indexOf(part) === index).join(fa ? "، " : ", "),
    text.country,
  ].filter(Boolean);
  const postalCode = raw.postalCode && /^0+$/.test(raw.postalCode) ? "" : raw.postalCode;
  const phone = raw.phone;
  const customer = order?.user ? (fa && order.user.firstNameFa ? `${order.user.firstNameFa} ${order.user.lastNameFa ?? ""}` : `${order.user.firstName} ${order.user.lastName}`).trim() : order?.email;
  const money = (value: string | number | undefined) => formatOrderMoney(value, order?.currency ?? "USD", language);
  const lineName = (line: OrderLine) => fa && line.product?.nameFa ? line.product.nameFa : line.productName;
  const date = order ? new Date(order.placedAt).toLocaleString(fa ? "fa-IR-u-ca-persian" : "en-US", { dateStyle: "medium", timeStyle: "short" }) : "";
  const stockNote = order && returnsStock(order.status);

  return <dialog ref={dialog} className="admin-order-details-dialog" dir={fa ? "rtl" : "ltr"} aria-labelledby={titleId} data-no-translate
    onClose={onClose} onCancel={() => { if (busy) return; }}>
    <header>
      <div><h2 id={titleId}>{fa ? "جزئیات سفارش" : "Order details"}</h2>{order && <OrderCode value={order.number} />}</div>
      <button type="button" className="admin-order-products-close" aria-label={fa ? "بستن" : "Close"} onClick={() => dialog.current?.close()}>×</button>
    </header>
    <div className="admin-order-details-body">
      {!order && !loadError && <p className="admin-order-details-loading" role="status">{fa ? "در حال بارگذاری…" : "Loading…"}</p>}
      {loadError && <p className="admin-order-details-error" role="alert">{loadError}</p>}
      {order && <>
        <section className="admin-order-summary" aria-label={fa ? "خلاصه" : "Summary"}>
          <div><small>{fa ? "مشتری" : "Customer"}</small><strong>{customer}</strong><span dir="ltr">{order.email}</span></div>
          <div><small>{fa ? "تاریخ ثبت" : "Placed"}</small><strong>{date}</strong></div>
          <div><small>{fa ? "وضعیت" : "Status"}</small><strong>{orderStatusLabel(order.status, language)}</strong></div>
          <div><small>{fa ? "پرداخت" : "Payment"}</small><strong>{paymentStatusLabel(order.paymentStatus, language)}</strong></div>
        </section>
        {stockNote && <p className="admin-order-details-hint">{fa ? "کالاهای این سفارش به انبار برگردانده شده‌اند." : "The items of this order were returned to stock."}</p>}
        <section aria-label={fa ? "اقلام" : "Items"}>
          <h3>{fa ? "اقلام سفارش" : "Items"}</h3>
          <ul className="admin-order-lines">
            {order.items.map((line) => <li key={line.id}>
              <div className="admin-order-line-name"><strong>{lineName(line)}</strong><small><bdi dir="ltr" className="admin-order-sku">{line.sku}</bdi>{line.variantName && line.variantName !== "Default" ? <span>{` · ${line.variantName}`}</span> : null}</small></div>
              <span>{fa ? `${line.quantity.toLocaleString("fa-IR")} × ` : `${line.quantity} × `}{money(line.unitPrice)}</span>
              <b>{money(line.total)}</b>
            </li>)}
          </ul>
          <dl className="admin-order-totals">
            <div><dt>{fa ? "جمع اقلام" : "Subtotal"}</dt><dd>{money(order.subtotal)}</dd></div>
            {Number(order.discountTotal) > 0 && <div><dt>{fa ? "تخفیف" : "Discount"}{order.couponCode ? ` (${order.couponCode})` : ""}</dt><dd>−{money(order.discountTotal)}</dd></div>}
            <div><dt>{fa ? "هزینه ارسال" : "Shipping"}</dt><dd>{Number(order.shippingTotal) > 0 ? money(order.shippingTotal) : (fa ? "رایگان" : "Free")}</dd></div>
            {Number(order.taxTotal) > 0 && <div><dt>{fa ? "مالیات" : "Tax"}</dt><dd>{money(order.taxTotal)}</dd></div>}
            <div className="grand"><dt>{fa ? "مبلغ کل" : "Total"}</dt><dd>{money(order.grandTotal)}</dd></div>
          </dl>
        </section>
        <section aria-label={fa ? "آدرس" : "Address"}>
          <h3>{fa ? "آدرس تحویل" : "Delivery address"}</h3>
          {addressLines.length === 0 ? <p>—</p> : <address className="admin-order-address">
            {recipient && <strong>{recipient}</strong>}
            {addressLines.map((line, index) => <span key={index}>{line}</span>)}
            <dl>
              {postalCode && <div><dt>{fa ? "کد پستی" : "Postal code"}</dt><dd dir="ltr">{fa ? Number(postalCode).toString().replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]) : postalCode}</dd></div>}
              {phone && <div><dt>{fa ? "تلفن" : "Phone"}</dt><dd dir="ltr">{fa ? phone.replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]) : phone}</dd></div>}
            </dl>
          </address>}
          {order.customerNote?.trim() && <><h3>{fa ? "توضیحات مشتری" : "Customer note"}</h3><p className="admin-order-note-text" dir="auto">{order.customerNote}</p></>}
        </section>
        <section aria-label={fa ? "ارسال" : "Shipping"}>
          <h3>{fa ? "ارسال و رهگیری" : "Shipping and tracking"}</h3>
          <div className="admin-order-form">
            <div className="admin-order-field"><span>{fa ? "وضعیت ارسال" : "Shipment status"}</span>
              <AdminSelect label={fa ? "وضعیت ارسال" : "Shipment status"} language={language} value={shipment.status}
                options={SHIPMENT_STATUSES.map((status) => ({ value: status, label: shipmentStatusLabel(status, language) }))}
                onChange={(status) => setShipment({ ...shipment, status })} /></div>
            <label><span>{fa ? "شرکت حمل" : "Carrier"}</span><input value={shipment.carrier} maxLength={80} onChange={(event) => setShipment({ ...shipment, carrier: event.target.value })} /></label>
            <label><span>{fa ? "کد رهگیری" : "Tracking number"}</span><input dir="ltr" value={shipment.trackingNumber} maxLength={80} onChange={(event) => setShipment({ ...shipment, trackingNumber: event.target.value })} /></label>
            <label><span>{fa ? "لینک رهگیری" : "Tracking link"}</span><input dir="ltr" inputMode="url" placeholder="https://…" value={shipment.trackingUrl} maxLength={500} onChange={(event) => setShipment({ ...shipment, trackingUrl: event.target.value })} /></label>
          </div>
          <div className="admin-order-form-actions"><button type="button" className="primary" disabled={busy !== ""} onClick={() => void saveShipment()}>{busy === "shipment" ? (fa ? "در حال ذخیره…" : "Saving…") : (fa ? "ذخیره ارسال" : "Save shipping")}</button></div>
        </section>
        <section aria-label={fa ? "یادداشت داخلی" : "Internal note"}>
          <h3>{fa ? "یادداشت داخلی" : "Internal note"}</h3>
          <textarea rows={3} maxLength={1000} value={note} dir={fa ? "rtl" : "ltr"} lang={fa ? "fa" : "en"} placeholder={fa ? "فقط برای تیم فروشگاه دیده می‌شود" : "Only visible to the store team"} onChange={(event) => setNote(event.target.value)} />
          <div className="admin-order-form-actions"><button type="button" className="primary" disabled={busy !== ""} onClick={() => void saveNote()}>{busy === "note" ? (fa ? "در حال ذخیره…" : "Saving…") : (fa ? "ذخیره یادداشت" : "Save note")}</button></div>
        </section>
        {message && <p className={`admin-order-details-message ${message.kind}`} role={message.kind === "error" ? "alert" : "status"}>{message.text}</p>}
      </>}
    </div>
  </dialog>;
}
