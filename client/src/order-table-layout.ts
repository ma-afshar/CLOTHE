// Transfer space only between the requested columns. Auto table layout would
// otherwise redistribute the released space among all flexible columns.
export function balanceOrderColumns(table: HTMLTableElement | null) {
  if (!table) return () => {};
  const originalLayout = table.style.tableLayout;
  const columns = document.createElement("colgroup");
  let disposed = false;
  let frame = 0;
  const measure = () => {
    if (disposed) return;
    columns.remove();
    table.style.tableLayout = originalLayout;
    const headings = Array.from(table.tHead?.rows[0]?.cells ?? []);
    if (headings.length !== 7) return;
    const widths = headings.map((cell) => cell.getBoundingClientRect().width);
    if (!widths[0]) return;
    const codeCells = Array.from(table.querySelectorAll<HTMLElement>("tbody tr > td:first-child"));
    const minimum = Math.max(0, ...codeCells.map((cell) => {
      const code = cell.querySelector<HTMLElement>("[data-order-code]");
      const style = getComputedStyle(cell);
      return (code?.getBoundingClientRect().width ?? 0)
        + parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) + 2;
    }));
    const transfer = Math.min(36, Math.max(0, widths[0] - minimum));
    widths[0] -= transfer;
    widths[2] += transfer;
    const priceCells = Array.from(table.querySelectorAll<HTMLElement>("tr > :nth-child(4)"));
    const priceMinimum = Math.max(0, ...priceCells.map((cell) => {
      const range = document.createRange();
      range.selectNodeContents(cell);
      const style = getComputedStyle(cell);
      return range.getBoundingClientRect().width
        + parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) + 2;
    }));
    const priceTransfer = Math.min(10, Math.max(0, widths[3] - priceMinimum));
    widths[3] -= priceTransfer;
    widths[6] += priceTransfer;
    const codeToActions = Math.min(8, Math.max(0, widths[0] - minimum));
    widths[0] -= codeToActions;
    const customerCells = Array.from(table.querySelectorAll<HTMLElement>("tr > :nth-child(2)"));
    const customerMinimum = Math.max(0, ...customerCells.map((cell) => {
      const range = document.createRange();
      range.selectNodeContents(cell);
      const style = getComputedStyle(cell);
      return range.getBoundingClientRect().width
        + parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) + 2;
    }));
    const customerToActions = Math.min(8, Math.max(0, widths[1] - customerMinimum));
    widths[1] -= customerToActions;
    widths[6] += codeToActions + customerToActions;
    columns.replaceChildren(...widths.map((width) => {
      const column = document.createElement("col");
      column.style.width = `${width}px`;
      return column;
    }));
    table.prepend(columns);
    table.style.tableLayout = "fixed";
  };
  const schedule = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(measure);
  };
  const observer = new ResizeObserver(schedule);
  if (table.parentElement) observer.observe(table.parentElement);
  schedule();
  void document.fonts.ready.then(() => { if (!disposed) schedule(); });
  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    columns.remove();
    table.style.tableLayout = originalLayout;
  };
}
