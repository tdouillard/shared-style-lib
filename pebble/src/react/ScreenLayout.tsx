import type { ReactNode } from "react";
import { layoutBox, monitorStyle, pointStyle, type Rect } from "../layout.ts";

export interface LayoutScreen extends Rect {
  id: string;
  name: ReactNode;
  primary?: boolean;
}

export type MonitorState = "target" | "current" | "off" | "pointer" | undefined;

/**
 * Diagram of the monitors at their real positions and proportions.
 * `line(s)` is the small text under each name; `state(s)` highlights one ("target" = "move here").
 * With `onSelect`, monitors are buttons. `cursor` draws a live pointer dot (desktop coordinates).
 */
export function ScreenLayout<S extends LayoutScreen>({
  screens,
  line,
  state,
  label,
  onSelect,
  cursor,
}: {
  screens: S[];
  line?: (s: S) => ReactNode;
  state?: (s: S) => MonitorState;
  label?: (s: S) => string;
  onSelect?: (s: S) => void;
  cursor?: { x: number; y: number } | null;
}) {
  const box = layoutBox(screens);
  return (
    <div className="pb-layout" style={{ aspectRatio: `${box.W} / ${box.H}` }}>
      {screens.map((s) => {
        const st = state?.(s);
        const cls = `pb-mon ${s.primary ? "is-primary" : ""} ${st === "pointer" ? "has-pointer" : st ? `is-${st}` : ""}`;
        const content = (
          <>
            <b>{s.name}</b>
            {line && <span>{line(s)}</span>}
          </>
        );
        return onSelect ? (
          <button key={s.id} type="button" className={cls} style={monitorStyle(s, box)} aria-label={label?.(s)} onClick={() => onSelect(s)}>
            {content}
          </button>
        ) : (
          <div key={s.id} className={cls} style={monitorStyle(s, box)} aria-label={label?.(s)}>
            {content}
          </div>
        );
      })}
      {cursor && <span className="pb-cursor-dot" style={pointStyle(cursor.x, cursor.y, box)} aria-hidden />}
    </div>
  );
}
