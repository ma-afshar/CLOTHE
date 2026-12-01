import { useId, useRef } from "react";
import OrderCode from "./OrderCode";

export default function AdminOrderNoteButton({ number, note, language }: {
  number: string;
  note?: string | null;
  language: "fa" | "en";
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const fa = language === "fa";
  const hasNote = Boolean(note?.trim());
  const label = hasNote
    ? (fa ? "توضیحات مشتری" : "Customer note")
    : (fa ? "توضیحاتی ثبت نشده است" : "No customer note");

  return <span data-no-translate title={label}>
    <button type="button" className="admin-order-note-button" disabled={!hasNote}
      title={label} aria-label={`${label} — ${number}`} aria-haspopup="dialog"
      onClick={() => dialog.current?.showModal()}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20 15a3 3 0 0 1-3 3H9l-5 3V6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3Z" />
        <path d="M8 8h8M8 12h5" />
      </svg>
    </button>
    {hasNote && <dialog ref={dialog} className="admin-order-note-dialog" dir={fa ? "rtl" : "ltr"}
      aria-labelledby={titleId}>
      <header>
        <h2 id={titleId}>{fa ? "توضیحات مشتری" : "Customer note"}</h2>
        <OrderCode value={number} />
      </header>
      <p className="admin-order-note-text" dir="auto">{note}</p>
      <footer><button type="button" autoFocus onClick={() => dialog.current?.close()}>
        {fa ? "بستن" : "Close"}
      </button></footer>
    </dialog>}
  </span>;
}
