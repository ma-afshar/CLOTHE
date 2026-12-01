import { useEffect, useState } from "react";

const initialSize = () => window.innerWidth > 1280 ? 10 : Math.max(1, Math.min(10,
  Math.floor((window.innerHeight - 440) / (window.innerWidth <= 430 ? 120 : 68))));

/** Reserve room for the toolbar, table heading and pagination without clipping rows. */
export function useTablePageSize(context: string) {
  const [size, setSize] = useState(initialSize);
  useEffect(() => {
    const reset = () => setSize(initialSize());
    reset();
    window.addEventListener("resize", reset);
    return () => window.removeEventListener("resize", reset);
  }, [context]);
  useEffect(() => {
    if (window.innerWidth > 1280) return;
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const table = document.querySelector<HTMLTableElement>(".admin-resource-table table");
        if (!table) return;
        const rows = Array.from(table.tBodies[0]?.rows ?? []).filter(row => !row.hidden);
        if (!rows.length) return;
        const scroller = document.querySelector(".admin-content");
        const top = table.getBoundingClientRect().top + (scroller?.scrollTop ?? 0);
        const header = table.tHead?.getBoundingClientRect().height ?? 0;
        const footer = table.parentElement?.querySelector(".admin-pagination")?.getBoundingClientRect().height ?? 90;
        const rowHeight = Math.max(...rows.map(row => row.getBoundingClientRect().height));
        if (!rowHeight) return;
        const fit = Math.max(1, Math.floor((window.innerHeight - top - header - footer - 32) / rowHeight));
        setSize(current => Math.min(current, fit));
      });
    };
    const observer = new MutationObserver(measure);
    const host = document.querySelector(".admin-content");
    if (host) observer.observe(host, { childList: true, subtree: true });
    measure();
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [context, size]);
  return size;
}
