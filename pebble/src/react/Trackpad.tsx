import { useEffect, useRef, type ReactNode } from "react";
import { attachScrollStrip, attachTrackpad, type TrackpadHandlers, type TrackpadOptions } from "../trackpad.ts";
import { Icon } from "./Icon.tsx";

/** Keeps the latest handlers without re-attaching listeners on every render. */
function useLatest<T>(v: T) {
  const r = useRef(v);
  r.current = v;
  return r;
}

/**
 * Touch trackpad: drag to move, tap / double-tap to click, two-finger tap to right-click, two-finger drag to scroll.
 * `holding` draws the "button held" outline.
 */
export function Trackpad({
  holding,
  hint,
  label = "Trackpad. Drag to move the pointer, tap to click, two-finger tap to right-click, two-finger drag to scroll.",
  options,
  ...handlers
}: TrackpadHandlers & { holding?: boolean; hint?: ReactNode; label?: string; options?: TrackpadOptions }) {
  const ref = useRef<HTMLDivElement>(null);
  const h = useLatest(handlers);
  const optKey = JSON.stringify(options ?? {});
  useEffect(() => {
    if (!ref.current) return;
    return attachTrackpad(
      ref.current,
      {
        onMove: (dx, dy) => h.current.onMove?.(dx, dy),
        onClick: (b, d) => h.current.onClick?.(b, d),
        onScroll: (n) => h.current.onScroll?.(n),
        onDragEnd: () => h.current.onDragEnd?.(),
        onTouchChange: (t) => h.current.onTouchChange?.(t),
      },
      JSON.parse(optKey) as TrackpadOptions,
    );
  }, [h, optKey]);
  return (
    <div ref={ref} className={`pb-pad ${holding ? "is-holding" : ""}`} role="application" aria-label={label}>
      <div className="pb-pad__hint">
        {hint ?? (
          <>
            <b>Drag to move</b>
            <span>Tap to click · double-tap to double-click</span>
            <span>Two-finger tap to right-click</span>
            <span>Two-finger drag to scroll</span>
          </>
        )}
      </div>
    </div>
  );
}

/** Vertical strip next to the pad: drag up / down to scroll. lines > 0 = down. */
export function ScrollStrip({ onScroll, label = "Scroll" }: { onScroll: (lines: number) => void; label?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const cb = useLatest(onScroll);
  useEffect(() => {
    if (!ref.current) return;
    return attachScrollStrip(ref.current, (n) => cb.current(n));
  }, [cb]);
  return (
    <div ref={ref} className="pb-scroller" role="application" aria-label={`${label} strip. Drag up or down to scroll.`}>
      <Icon name="chevup" />
      <span className="pb-scroller__label">{label}</span>
      <Icon name="chevdown" />
    </div>
  );
}
