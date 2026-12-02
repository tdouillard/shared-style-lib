import { ICONS, type IconName } from "../icons.ts";

/** Outline icon from the Pebble set. Size follows `--pb-icon-size` (default 1em) unless `size` is given. */
export function Icon({ name, size, className = "", label }: { name: IconName; size?: number; className?: string; label?: string }) {
  return (
    <svg
      className={`pb-icon ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={size ? { inlineSize: size, blockSize: size } : undefined}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      dangerouslySetInnerHTML={{ __html: ICONS[name] ?? "" }}
    />
  );
}
