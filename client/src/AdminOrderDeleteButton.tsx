import { useId, useRef, useState } from "react";
import OrderCode from "./OrderCode";

export default function AdminOrderDeleteButton({ number, language, onDelete }: {
  number: string;
  language: "fa" | "en";
  onDelete: () => Promise<void>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const titleId = useId();
  const descriptionId = useId();
  const fa = language === "fa";

  const remove = async () => {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setError("");
    try {
      await onDelete();
      dialog.current?.close();
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : "";
      setError(fa ? (message === "Order not found." ? "این سفارش دیگر وجود ندارد." : "حذف سفارش انجام نشد. دوباره تلاش کنید.") : message || "Could not delete the order. Please try again.");
    } finally {
      busy.current = false;
      setPending(false);
    }
  };

  return <span data-no-translate>
    <button type="button" className="admin-order-delete-button admin-delete-icon admin-danger-button" aria-label={fa ? `حذف سفارش ${number}` : `Delete order ${number}`} title={fa ? "حذف" : "Delete"} onClick={() => { setError(""); dialog.current?.showModal(); }}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5" /></svg>
    </button>
    <dialog ref={dialog} className="admin-order-delete-dialog" dir={fa ? "rtl" : "ltr"} aria-labelledby={titleId} aria-describedby={descriptionId} onCancel={(event) => { if (busy.current) event.preventDefault(); }}>
      <h2 id={titleId}>{fa ? "حذف کامل سفارش" : "Delete entire order"}</h2>
<p id={descriptionId}>{fa ? <>سفارش <b><OrderCode value={number} /></b> همراه با اقلام و اطلاعات پرداخت و ارسال آن برای همیشه حذف شود؟ این کار قابل بازگشت نیست.</> : <>Permanently delete order <b><OrderCode value={number} /></b>, including its items, payment records and shipment? This cannot be undone.</>}</p>
      <p className="admin-order-delete-note">{fa ? "حذف سفارش باعث بازپرداخت وجه یا تغییر موجودی نمی‌شود." : "Deleting an order does not refund payments or change stock."}</p>
      {error && <p className="admin-order-delete-error" role="alert">{error}</p>}
      <footer>
        <button type="button" autoFocus disabled={pending} onClick={() => dialog.current?.close()}>{fa ? "انصراف" : "Cancel"}</button>
        <button type="button" className="admin-order-delete-confirm" disabled={pending} onClick={() => void remove()}>{pending ? (fa ? "در حال حذف…" : "Deleting…") : (fa ? "حذف سفارش" : "Delete order")}</button>
      </footer>
    </dialog>
  </span>;
}
