import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { nextStatuses, orderStatusLabel } from "./orderStatus";

/**
 * Status picker for one order. Only the statuses the order may move to are offered.
 * It is a real button + listbox: keyboard (arrows, Home/End, Enter, Escape) and screen readers work.
 */
export default function AdminOrderStatusMenu({ orderNumber, status, language, disabled, onChange }: {
  orderNumber: string;
  status: string;
  language: "fa" | "en";
  disabled?: boolean;
  onChange: (status: string) => void;
}) {
  const fa = language === "fa";
  const options = nextStatuses(status);
  const locked = disabled || options.length === 0;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [position, setPosition] = useState<{ top: number; left: number; width: number } | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const listId = useId();

  const close = (returnFocus = true) => { setOpen(false); if (returnFocus) trigger.current?.focus(); };

  useLayoutEffect(() => {
    if (!open || !trigger.current) return;
    const rect = trigger.current.getBoundingClientRect();
    const height = menu.current?.offsetHeight ?? options.length * 36 + 12;
    const gap = 6;
    const opensUp = window.innerHeight - rect.bottom < height + gap && rect.top >= height + gap;
    setPosition({
      top: Math.max(8, opensUp ? rect.top - height - gap : Math.min(rect.bottom + gap, window.innerHeight - height - 8)),
      left: Math.max(8, Math.min(rect.left, window.innerWidth - rect.width - 8)),
      width: rect.width,
    });
  }, [open, options.length]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!menu.current?.contains(target) && !trigger.current?.contains(target)) close(false);
    };
    const reposition = () => close(false);
    document.addEventListener("mousedown", outside);
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);
    menu.current?.querySelectorAll<HTMLElement>("[role=option]")[active]?.focus();
    return () => { document.removeEventListener("mousedown", outside); window.removeEventListener("resize", reposition); window.removeEventListener("scroll", reposition, true); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const choose = (next: string) => { close(); onChange(next); };
  const move = (delta: number) => {
    const index = (active + delta + options.length) % options.length;
    setActive(index);
    menu.current?.querySelectorAll<HTMLElement>("[role=option]")[index]?.focus();
  };
  const onMenuKey = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); close(); }
    else if (event.key === "ArrowDown") { event.preventDefault(); move(1); }
    else if (event.key === "ArrowUp") { event.preventDefault(); move(-1); }
    else if (event.key === "Home") { event.preventDefault(); setActive(0); menu.current?.querySelectorAll<HTMLElement>("[role=option]")[0]?.focus(); }
    else if (event.key === "End") { event.preventDefault(); setActive(options.length - 1); menu.current?.querySelectorAll<HTMLElement>("[role=option]")[options.length - 1]?.focus(); }
    else if (event.key === "Tab") close(false);
  };

  const label = orderStatusLabel(status, language);
  const accessibleName = fa ? `وضعیت سفارش ${orderNumber}: ${label}` : `Order ${orderNumber} status: ${label}`;

  return <>
    <button ref={trigger} type="button" className={`admin-order-status-custom${open ? " open" : ""}`} data-status={status} data-no-translate
      disabled={locked} aria-haspopup={locked ? undefined : "listbox"} aria-expanded={locked ? undefined : open} aria-controls={open ? listId : undefined}
      aria-label={accessibleName} title={options.length === 0 ? (fa ? "این وضعیت نهایی است" : "This status is final") : undefined}
      onClick={() => { setActive(0); setOpen((value) => !value); }}
      onKeyDown={(event) => { if (!locked && (event.key === "ArrowDown" || event.key === "ArrowUp")) { event.preventDefault(); setActive(0); setOpen(true); } }}>
      <span>{label}</span>{!locked && <i aria-hidden="true" />}
    </button>
    {open && createPortal(
      <div ref={menu} id={listId} role="listbox" aria-label={fa ? "تغییر وضعیت به" : "Change status to"} className="admin-order-status-floating"
        data-no-translate dir={fa ? "rtl" : "ltr"} onKeyDown={onMenuKey}
        style={{ top: position?.top ?? -9999, left: position?.left ?? -9999, width: position?.width, visibility: position ? "visible" : "hidden" }}>
        {options.map((option, index) => <button key={option} type="button" role="option" aria-selected={false} tabIndex={index === active ? 0 : -1}
          data-status={option} onClick={() => choose(option)} onMouseEnter={() => setActive(index)}>{orderStatusLabel(option, language)}</button>)}
      </div>, document.body)}
  </>;
}
