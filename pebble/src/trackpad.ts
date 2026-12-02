/**
 * Touch trackpad gestures, framework-agnostic.
 *   one finger drag      → onMove(dx, dy)          (CSS pixels since the last event)
 *   tap / double tap     → onClick("left", double)
 *   two-finger tap       → onClick("right", false)
 *   two-finger drag      → onScroll(lines)          (lines > 0 = scroll down; fingers up scrolls down, like Windows)
 *   mouse wheel on pad   → onScroll(±1)
 * The element gets `is-touching` while a finger is down, and a `.pb-touch-dot` under each finger.
 */

export type MouseButton = "left" | "right";

export interface TrackpadHandlers {
  onMove?: (dx: number, dy: number) => void;
  onClick?: (button: MouseButton, double: boolean) => void;
  onScroll?: (lines: number) => void;
  /** A one-finger drag ended (useful while a button is held). */
  onDragEnd?: () => void;
  onTouchChange?: (touching: boolean) => void;
}

export interface TrackpadOptions {
  /** Finger travel (px) per scrolled line. Default 14. */
  lineStep?: number;
  /** A touch shorter than this (ms) and moving less than `tapSlop` is a tap. Default 260. */
  tapMs?: number;
  /** Default 10 px. */
  tapSlop?: number;
  /** Two taps closer than this (ms) are a double-click. Default 320. */
  doubleMs?: number;
  /** Draw a dot under each finger. Default true. */
  dots?: boolean;
}

interface Finger {
  x: number;
  y: number;
  dot?: HTMLElement;
}

interface Gesture {
  start: number;
  moved: number;
  maxFingers: number;
  scroll: number;
}

/** Attach trackpad gestures to an element. Returns a function that removes them. */
export function attachTrackpad(el: HTMLElement, h: TrackpadHandlers, opts: TrackpadOptions = {}): () => void {
  const { lineStep = 14, tapMs = 260, tapSlop = 10, doubleMs = 320, dots = true } = opts;
  const fingers = new Map<number, Finger>();
  let g: Gesture | null = null;
  let lastTap = 0;

  const local = (e: PointerEvent): [number, number] => {
    const r = el.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const placeDot = (dot: HTMLElement | undefined, e: PointerEvent) => {
    if (!dot) return;
    const [lx, ly] = local(e);
    dot.style.transform = `translate(${lx}px, ${ly}px)`;
  };

  const down = (e: PointerEvent) => {
    e.preventDefault();
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      /* pointer already gone */
    }
    let dot: HTMLElement | undefined;
    if (dots) {
      dot = document.createElement("span");
      dot.className = "pb-touch-dot";
      el.appendChild(dot);
      placeDot(dot, e);
    }
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, dot });
    if (fingers.size === 1) {
      g = { start: performance.now(), moved: 0, maxFingers: 1, scroll: 0 };
      el.classList.add("is-touching");
      h.onTouchChange?.(true);
    } else if (g) {
      g.maxFingers = Math.max(g.maxFingers, fingers.size);
    }
  };

  const move = (e: PointerEvent) => {
    const f = fingers.get(e.pointerId);
    if (!f || !g) return;
    const dx = e.clientX - f.x;
    const dy = e.clientY - f.y;
    f.x = e.clientX;
    f.y = e.clientY;
    placeDot(f.dot, e);
    g.moved += Math.abs(dx) + Math.abs(dy);
    if (fingers.size === 1 && g.maxFingers === 1) {
      if (dx || dy) h.onMove?.(dx, dy);
    } else if (fingers.size >= 2) {
      g.scroll += dy / fingers.size;
      const n = Math.trunc(g.scroll / lineStep);
      if (n) {
        g.scroll -= n * lineStep;
        h.onScroll?.(-n);
      }
    }
  };

  const up = (e: PointerEvent) => {
    const f = fingers.get(e.pointerId);
    if (!f) return;
    f.dot?.remove();
    fingers.delete(e.pointerId);
    if (fingers.size > 0 || !g) return;
    el.classList.remove("is-touching");
    h.onTouchChange?.(false);
    const quick = performance.now() - g.start < tapMs && g.moved < tapSlop;
    if (quick && e.type !== "pointercancel") {
      if (g.maxFingers >= 2) {
        h.onClick?.("right", false);
      } else {
        const now = performance.now();
        if (now - lastTap < doubleMs) {
          h.onClick?.("left", true);
          lastTap = 0;
        } else {
          h.onClick?.("left", false);
          lastTap = now;
        }
      }
    } else if (g.maxFingers === 1 && g.moved >= tapSlop) {
      h.onDragEnd?.();
    }
    g = null;
  };

  const wheel = (e: WheelEvent) => {
    e.preventDefault();
    if (e.deltaY) h.onScroll?.(Math.sign(e.deltaY));
  };
  const noMenu = (e: Event) => e.preventDefault();

  el.addEventListener("pointerdown", down);
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerup", up);
  el.addEventListener("pointercancel", up);
  el.addEventListener("wheel", wheel, { passive: false });
  el.addEventListener("contextmenu", noMenu);
  return () => {
    el.removeEventListener("pointerdown", down);
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerup", up);
    el.removeEventListener("pointercancel", up);
    el.removeEventListener("wheel", wheel);
    el.removeEventListener("contextmenu", noMenu);
    fingers.forEach((f) => f.dot?.remove());
    fingers.clear();
    el.classList.remove("is-touching");
  };
}

/** Vertical scroll strip: drag up/down (or wheel) to scroll. lines > 0 = scroll down. */
export function attachScrollStrip(el: HTMLElement, onScroll: (lines: number) => void, { lineStep = 14 } = {}): () => void {
  let s: { id: number; y: number; acc: number } | null = null;
  const down = (e: PointerEvent) => {
    e.preventDefault();
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      /* pointer already gone */
    }
    s = { id: e.pointerId, y: e.clientY, acc: 0 };
    el.classList.add("is-touching");
  };
  const move = (e: PointerEvent) => {
    if (!s || e.pointerId !== s.id) return;
    s.acc += e.clientY - s.y;
    s.y = e.clientY;
    const n = Math.trunc(s.acc / lineStep);
    if (n) {
      s.acc -= n * lineStep;
      onScroll(-n);
    }
  };
  const up = (e: PointerEvent) => {
    if (s && e.pointerId === s.id) {
      s = null;
      el.classList.remove("is-touching");
    }
  };
  const wheel = (e: WheelEvent) => {
    e.preventDefault();
    if (e.deltaY) onScroll(Math.sign(e.deltaY));
  };
  el.addEventListener("pointerdown", down);
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerup", up);
  el.addEventListener("pointercancel", up);
  el.addEventListener("wheel", wheel, { passive: false });
  return () => {
    el.removeEventListener("pointerdown", down);
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerup", up);
    el.removeEventListener("pointercancel", up);
    el.removeEventListener("wheel", wheel);
    el.classList.remove("is-touching");
  };
}
