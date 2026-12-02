/** Geometry for monitor layout diagrams: places real monitor rectangles inside a box of percentages. */

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface LayoutBox {
  minX: number;
  minY: number;
  W: number;
  H: number;
}

/** Bounding box of all rectangles (W/H are at least 1 so nothing divides by zero). */
export function layoutBox(rects: Rect[]): LayoutBox {
  if (!rects.length) return { minX: 0, minY: 0, W: 1, H: 1 };
  const minX = Math.min(...rects.map((r) => r.x));
  const minY = Math.min(...rects.map((r) => r.y));
  const maxX = Math.max(...rects.map((r) => r.x + r.w));
  const maxY = Math.max(...rects.map((r) => r.y + r.h));
  return { minX, minY, W: Math.max(1, maxX - minX), H: Math.max(1, maxY - minY) };
}

/** CSS for one monitor inside the diagram, with a `gap`px gutter between neighbours. */
export function monitorStyle(r: Rect, box: LayoutBox, gap = 3): { left: string; top: string; width: string; height: string } {
  return {
    left: `calc(${((r.x - box.minX) / box.W) * 100}% + ${gap}px)`,
    top: `calc(${((r.y - box.minY) / box.H) * 100}% + ${gap}px)`,
    width: `calc(${(r.w / box.W) * 100}% - ${gap * 2}px)`,
    height: `calc(${(r.h / box.H) * 100}% - ${gap * 2}px)`,
  };
}

/** Position of a desktop point in the diagram, as percentages. */
export function pointStyle(x: number, y: number, box: LayoutBox): { left: string; top: string } {
  return { left: `${((x - box.minX) / box.W) * 100}%`, top: `${((y - box.minY) / box.H) * 100}%` };
}

/** The rectangle containing a point, if any. */
export function rectAt<T extends Rect>(rects: T[], x: number, y: number): T | undefined {
  return rects.find((r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h);
}

/** Nearest point that is on one of the rectangles (keeps a pointer on the desktop). */
export function clampToRects(rects: Rect[], x: number, y: number): [number, number] {
  let best: [number, number] = [x, y];
  let bestD = Infinity;
  for (const r of rects) {
    const cx = Math.min(Math.max(x, r.x), r.x + r.w - 1);
    const cy = Math.min(Math.max(y, r.y), r.y + r.h - 1);
    const d = (cx - x) ** 2 + (cy - y) ** 2;
    if (d < bestD) {
      bestD = d;
      best = [cx, cy];
    }
  }
  return best;
}
