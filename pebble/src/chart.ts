/** SVG `points` for a polyline of `values` drawn in a `width`×`height` viewBox, scaled to `max` (default: 115% of the peak). */
export function linePoints(values: number[], { width = 300, height = 80, max }: { width?: number; height?: number; max?: number } = {}): string {
  const n = values.length;
  if (!n) return "";
  const top = max ?? Math.max(1e-9, ...values) * 1.15;
  const step = n > 1 ? width / (n - 1) : 0;
  return values.map((v, i) => `${(i * step).toFixed(1)},${(height - (Math.max(0, v) / top) * (height - 4)).toFixed(1)}`).join(" ");
}
