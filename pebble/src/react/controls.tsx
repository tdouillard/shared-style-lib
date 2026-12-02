import { useEffect, useId, useLayoutEffect, useRef, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { setRangeFill } from "../range.ts";
import { Icon } from "./Icon.tsx";

/* ---------------------------------------------------------------- icons */

/** Two-letter monogram in a raised circle, tinted by `hue` (0-360). */
export function AppIcon({ mono, hue = 220, large }: { mono: string; hue?: number; large?: boolean }) {
  return (
    <span className={`pb-appicon ${large ? "pb-appicon--lg" : ""}`} style={{ ["--h" as string]: hue }} aria-hidden>
      {mono}
    </span>
  );
}

/** Program icon from an image URL; falls back to a monogram when there is no image or it fails to load. */
export function ProgIcon({ src, mono, hue, large }: { src?: string; mono: string; hue?: number; large?: boolean }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [src]);
  if (!src || broken) return <AppIcon mono={mono} hue={hue} large={large} />;
  const size = large ? 52 : 40;
  return (
    <span className={`pb-progicon ${large ? "pb-progicon--lg" : ""}`}>
      <img src={src} alt="" width={size} height={size} loading="lazy" decoding="async" onError={() => setBroken(true)} />
    </span>
  );
}

/** A device glyph sitting in a well. */
export function DevIcon({ children, large }: { children: ReactNode; large?: boolean }) {
  return <span className={`pb-devicon ${large ? "pb-devicon--lg" : ""}`}>{children}</span>;
}

/** Two letters for a name: "Visual Studio Code" → "VS", "Steam" → "St". */
export function monogram(name: string): string {
  const words = name.replace(/[^\p{L}\p{N} ]/gu, " ").split(/\s+/).filter(Boolean);
  const m = words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? "?").slice(0, 2);
  return m.charAt(0).toUpperCase() + m.slice(1);
}

/** Stable hue for a string, so the same app always gets the same colour. */
export function hueOf(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h % 360;
}

/* ---------------------------------------------------------------- rows, meters, stats */

/**
 * List row: icon · name/meta · side · trailing. A <button> when it has `onClick`, a <div> otherwise.
 * Put rows in `<div className="pb-list">`.
 */
export function RowButton({
  icon,
  name,
  meta,
  side,
  trailing,
  chevron,
  pressed,
  compact,
  onClick,
  label,
}: {
  icon?: ReactNode;
  name: ReactNode;
  meta?: ReactNode;
  side?: ReactNode;
  /** Right-most element, e.g. <RowAction icon="move">Move</RowAction>. */
  trailing?: ReactNode;
  chevron?: boolean;
  pressed?: boolean;
  compact?: boolean;
  onClick?: () => void;
  label?: string;
}) {
  const body = (
    <>
      {icon}
      <span className="pb-row-btn__main">
        <span className="pb-row-btn__name">{name}</span>
        {meta != null && <span className="pb-row-btn__meta">{meta}</span>}
      </span>
      {side != null && <span className="pb-row-btn__side">{side}</span>}
      {trailing}
      {chevron && <Icon name="chev" className="pb-chev" />}
    </>
  );
  const cls = `pb-row-btn ${compact ? "pb-row-btn--compact" : ""}`;
  if (!onClick) return <div className={cls}>{body}</div>;
  return (
    <button type="button" className={cls} onClick={onClick} aria-pressed={pressed} aria-label={label}>
      {body}
    </button>
  );
}

/** Trailing action label on a row ("Move", "Launch"). */
export function RowAction({ icon, children }: { icon?: Parameters<typeof Icon>[0]["name"]; children: ReactNode }) {
  return (
    <span className="pb-row-btn__act">
      {icon && <Icon name={icon} />}
      {children}
    </span>
  );
}

/** Right-hand figures of a row: a value and a caption under it, optional meter. */
export function RowSide({ value, caption, meter }: { value: ReactNode; caption?: ReactNode; meter?: ReactNode }) {
  return (
    <>
      <span className="pb-row-btn__v">{value}</span>
      {caption != null && <span className="pb-row-btn__c">{caption}</span>}
      {meter}
    </>
  );
}

/** Thin bar, `value` from 0 to 1. `tone="hot"` turns it amber. */
export function Meter({ value, tone }: { value: number; tone?: "hot" | "bad" }) {
  const v = Math.min(1, Math.max(0, value));
  return (
    <span className="pb-meter" aria-hidden>
      <i className={tone ? `is-${tone}` : undefined} style={{ transform: `scaleX(${v})` }} />
    </span>
  );
}

/** Big figure card for a stats grid (`<div className="pb-grid pb-stats">`). */
export function Stat({ caption, value, unit, icon }: { caption: ReactNode; value: ReactNode; unit?: ReactNode; icon?: Parameters<typeof Icon>[0]["name"] }) {
  return (
    <div className="pb-card pb-stat">
      <span className="pb-stat__cap">
        {icon && <Icon name={icon} />}
        {caption}
      </span>
      <span className="pb-stat__val">
        {value}
        {unit && <small>{unit}</small>}
      </span>
    </div>
  );
}

/** Message + actions for an empty list. */
export function Empty({ children, actions }: { children: ReactNode; actions?: ReactNode }) {
  return (
    <div className="pb-card pb-empty">
      <p>{children}</p>
      {actions && <div className="pb-cluster pb-center">{actions}</div>}
    </div>
  );
}

/* ---------------------------------------------------------------- form controls */

/** Search field with a magnifier. */
export function SearchInput({
  value,
  onChange,
  label,
  className = "",
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "type"> & { value: string; onChange: (v: string) => void; label?: string }) {
  return (
    <div className={`pb-search ${className}`}>
      <Icon name="search" />
      <input
        className="pb-input"
        type="search"
        autoComplete="off"
        spellCheck={false}
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        {...rest}
      />
    </div>
  );
}

export interface SegOption<V extends string> {
  value: V;
  label: ReactNode;
}

/** Segmented control (a radio group). */
export function Segmented<V extends string>({
  options,
  value,
  onChange,
  label,
  className = "",
}: {
  options: SegOption<V>[];
  value: V;
  onChange: (v: V) => void;
  label: string;
  className?: string;
}) {
  const name = `pb-seg-${useId()}`;
  return (
    <div className={`pb-seg ${className}`} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <label key={o.value}>
          <input type="radio" name={name} value={o.value} checked={o.value === value} onChange={() => onChange(o.value)} />
          <span>{o.label}</span>
        </label>
      ))}
    </div>
  );
}

export interface ChoiceOption<V extends string> {
  value: V;
  label: ReactNode;
  sub?: ReactNode;
  disabled?: boolean;
}

/** A few big pressable options, one selected (e.g. which screen). */
export function Choices<V extends string>({
  options,
  value,
  onChange,
  label,
  columns,
}: {
  options: ChoiceOption<V>[];
  value: V | null | undefined;
  onChange: (v: V) => void;
  label?: string;
  columns?: number;
}) {
  return (
    <div className="pb-choices" role="group" aria-label={label} style={columns ? { ["--pb-cols" as string]: columns } : undefined}>
      {options.map((o) => (
        <button key={o.value} type="button" className="pb-choice" aria-pressed={o.value === value} disabled={o.disabled} onClick={() => onChange(o.value)}>
          <span className="pb-choice__n">{o.label}</span>
          {o.sub != null && <span className="pb-choice__r">{o.sub}</span>}
        </button>
      ))}
    </div>
  );
}

/** On/off switch (a button with role="switch"). */
export function Switch({ on, label, disabled, onChange }: { on: boolean; label: string; disabled?: boolean; onChange: (on: boolean) => void }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} className="pb-switch" onClick={() => onChange(!on)} />;
}

/** `<input type="range">` whose filled part follows the value. Same props as the native input. */
export function RangeSlider({ className = "", ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  const ref = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    if (ref.current) setRangeFill(ref.current);
  });
  return <input ref={ref} type="range" className={`pb-range ${className}`} onInput={(e) => setRangeFill(e.currentTarget)} {...props} />;
}

/* ---------------------------------------------------------------- shortcut with optional "tap again" confirm */

/**
 * Shortcut button (name + key combo). With `confirm`, the first tap arms it (showing `confirmText`)
 * and only a second tap within `armMs` runs it.
 */
export function Shortcut({
  name,
  keys,
  onPress,
  danger,
  confirm,
  confirmText = "Tap again to confirm",
  armMs = 3000,
  onArm,
}: {
  name: ReactNode;
  keys?: ReactNode;
  onPress: () => void;
  danger?: boolean;
  confirm?: boolean;
  confirmText?: ReactNode;
  armMs?: number;
  onArm?: () => void;
}) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), armMs);
    return () => clearTimeout(t);
  }, [armed, armMs]);
  const click = () => {
    if (confirm && !armed) {
      setArmed(true);
      onArm?.();
      return;
    }
    setArmed(false);
    onPress();
  };
  return (
    <button type="button" className={`pb-shortcut ${danger ? "pb-shortcut--danger" : ""} ${armed ? "is-armed" : ""}`} onClick={click}>
      <span className="pb-shortcut__n">{armed ? confirmText : name}</span>
      {keys != null && <span className="pb-shortcut__k">{keys}</span>}
    </button>
  );
}

/** Two-step destructive action: a button that turns into "Keep / Confirm". */
export function ConfirmAction({
  label,
  question,
  confirmLabel,
  cancelLabel = "Cancel",
  icon,
  onConfirm,
}: {
  label: ReactNode;
  question: ReactNode;
  confirmLabel: ReactNode;
  cancelLabel?: ReactNode;
  icon?: Parameters<typeof Icon>[0]["name"];
  onConfirm: () => void;
}) {
  const [asking, setAsking] = useState(false);
  if (!asking)
    return (
      <button type="button" className="pb-btn pb-btn--danger pb-btn--block" onClick={() => setAsking(true)}>
        {icon && <Icon name={icon} />}
        {label}
      </button>
    );
  return (
    <div className="pb-confirm" role="alert">
      <p>{question}</p>
      <div className="pb-confirm__actions">
        <button type="button" className="pb-btn" onClick={() => setAsking(false)} autoFocus>
          {cancelLabel}
        </button>
        <button
          type="button"
          className="pb-btn pb-btn--danger-solid"
          onClick={() => {
            setAsking(false);
            onConfirm();
          }}
        >
          {icon && <Icon name={icon} />}
          {confirmLabel}
        </button>
      </div>
    </div>
  );
}
