import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export type AdminSelectOption = { value: string; label: string };

/**
 * A styled dropdown that replaces the browser's native <select>.
 * Real button + listbox: arrows, Home/End, Enter/Space, Escape and Tab work, and screen readers get the roles.
 * The menu is rendered in a portal, so it is never clipped by a dialog or scrolling card.
 */
export default function AdminSelect({ label, value, options, language, disabled, onChange }: {
  label: string;
  value: string;
  options: AdminSelectOption[];
  language: "fa" | "en";
  disabled?: boolean;
  onChange: (value: string) => void;
}) {
  const fa = language === "fa";
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [position, setPosition] = useState<{ top: number; left: number; width: number } | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const listId = useId();
  const selectedIndex = Math.max(0, options.findIndex((option) => option.value === value));
  const selected = options[selectedIndex];

  // A modal <dialog> lives in the browser top layer, so the menu must be rendered inside it to be visible.
  const [host, setHost] = useState<HTMLElement>(() => document.body);
  const optionButtons = () => menu.current?.querySelectorAll<HTMLElement>("[role=option]");
  const close = (returnFocus = true) => { setOpen(false); if (returnFocus) trigger.current?.focus(); };
  const openMenu = () => { setHost((trigger.current?.closest("dialog[open]") as HTMLElement | null) ?? document.body); setActive(selectedIndex); setOpen(true); };

  useLayoutEffect(() => {
    if (!open || !trigger.current) return;
    const rect = trigger.current.getBoundingClientRect();
    const height = menu.current?.offsetHeight ?? Math.min(options.length * 38 + 12, 260);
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
    // Scrolling inside the menu itself must not close it; scrolling anything else does.
    const away = (event: Event) => { if (!menu.current?.contains(event.target as Node)) close(false); };
    const resize = () => close(false);
    document.addEventListener("mousedown", outside);
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", away, true);
    optionButtons()?.[active]?.focus();
    return () => { document.removeEventListener("mousedown", outside); window.removeEventListener("resize", resize); window.removeEventListener("scroll", away, true); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const choose = (next: string) => { close(); if (next !== value) onChange(next); };
  const focusAt = (index: number) => { setActive(index); optionButtons()?.[index]?.focus(); };
  const onMenuKey = (event: React.KeyboardEvent) => {
    const last = options.length - 1;
    if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); close(); }
    else if (event.key === "ArrowDown") { event.preventDefault(); focusAt(active >= last ? 0 : active + 1); }
    else if (event.key === "ArrowUp") { event.preventDefault(); focusAt(active <= 0 ? last : active - 1); }
    else if (event.key === "Home") { event.preventDefault(); focusAt(0); }
    else if (event.key === "End") { event.preventDefault(); focusAt(last); }
    else if (event.key === "Tab") close(false);
  };

  return <>
    <button ref={trigger} type="button" className={`admin-select${open ? " open" : ""}`} data-no-translate disabled={disabled}
      aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? listId : undefined} aria-label={`${label}: ${selected?.label ?? ""}`}
      onClick={() => (open ? close() : openMenu())}
      onKeyDown={(event) => { if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); openMenu(); } }}>
      <span>{selected?.label}</span><i aria-hidden="true" />
    </button>
    {open && createPortal(
      <div ref={menu} id={listId} role="listbox" aria-label={label} className="admin-select-menu" data-no-translate dir={fa ? "rtl" : "ltr"} onKeyDown={onMenuKey}
        style={{ top: position?.top ?? -9999, left: position?.left ?? -9999, width: position?.width, visibility: position ? "visible" : "hidden" }}>
        {options.map((option, index) => <button key={option.value} type="button" role="option" aria-selected={option.value === value} tabIndex={index === active ? 0 : -1}
          className={option.value === value ? "selected" : ""} onClick={() => choose(option.value)} onMouseEnter={() => setActive(index)}>
          <span>{option.label}</span>{option.value === value && <b aria-hidden="true">✓</b>}
        </button>)}
      </div>, host)}
  </>;
}
