/** Paint the filled part of a `.pb-range` (WebKit has no ::range-progress). Call on input and after setting the value. */
export function setRangeFill(input: HTMLInputElement): void {
  const min = Number(input.min || 0);
  const max = Number(input.max || 100);
  const pct = max > min ? ((Number(input.value) - min) / (max - min)) * 100 : 0;
  input.style.setProperty("--pb-fill", `${pct}%`);
}

/** Keep every `.pb-range` under `root` filled as it moves. Returns a cleanup function. */
export function bindRanges(root: ParentNode = document): () => void {
  const inputs = Array.from(root.querySelectorAll<HTMLInputElement>("input.pb-range"));
  const on = (e: Event) => setRangeFill(e.currentTarget as HTMLInputElement);
  inputs.forEach((i) => {
    setRangeFill(i);
    i.addEventListener("input", on);
  });
  return () => inputs.forEach((i) => i.removeEventListener("input", on));
}
