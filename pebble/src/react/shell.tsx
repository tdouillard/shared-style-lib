import type { ReactNode } from "react";
import type { IconName } from "../icons.ts";
import { Icon } from "./Icon.tsx";

export interface NavItem<Id extends string = string> {
  id: Id;
  label: string;
  icon: IconName;
  /** Small count shown on the item. */
  badge?: ReactNode;
  /** Only on the phone tab bar ("phone") or only in the desktop menu ("desktop"). */
  only?: "phone" | "desktop";
}

/**
 * Whole-page frame: header, navigation (bottom tab bar on phones, side menu ≥1024px) and the scrolling content.
 * Keep the phone tab bar to about 5 items; put the rest behind a "More" item with `only: "phone"`.
 */
export function AppShell<Id extends string>({
  header,
  brand,
  brandSub,
  nav,
  current,
  onNavigate,
  navFooter,
  children,
  label = "Sections",
}: {
  header: ReactNode;
  brand?: ReactNode;
  brandSub?: ReactNode;
  nav: NavItem<Id>[];
  current: Id;
  onNavigate: (id: Id) => void;
  /** Pinned to the bottom of the desktop menu (e.g. a theme switch). */
  navFooter?: ReactNode;
  children: ReactNode;
  label?: string;
}) {
  return (
    <div className="pb-app">
      {header}
      <nav className="pb-nav" aria-label={label}>
        {brand && (
          <div className="pb-nav__brand">
            {brand}
            {brandSub && <small>{brandSub}</small>}
          </div>
        )}
        {nav.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`pb-nav__btn ${item.only ? `pb-nav__btn--${item.only}` : ""}`}
            aria-current={item.id === current ? "page" : undefined}
            onClick={() => onNavigate(item.id)}
          >
            <Icon name={item.icon} />
            <span>{item.label}</span>
            {item.badge != null && item.badge !== 0 && <span className="pb-nav__badge">{item.badge}</span>}
          </button>
        ))}
        {navFooter && (
          <>
            <div className="pb-nav__spacer" />
            <div className="pb-nav__btn--desktop">{navFooter}</div>
          </>
        )}
      </nav>
      <main className="pb-main">{children}</main>
    </div>
  );
}

export interface HeaderStat {
  label: string;
  value: ReactNode;
}

/** Header strip: machine name, online state + detail, live figures on the right, optional extra actions. */
export function HostHeader({
  name,
  online,
  status,
  detail,
  stats = [],
  actions,
}: {
  name: ReactNode;
  online: boolean;
  /** Default "Online" / "Offline". */
  status?: ReactNode;
  /** Shown after the status, in monospace (an IP address…). */
  detail?: ReactNode;
  stats?: HeaderStat[];
  actions?: ReactNode;
}) {
  return (
    <header className="pb-top">
      <div className="pb-row" style={{ ["--pb-gap" as string]: "var(--pb-s4)" }}>
        <div className="pb-fill">
          <div className="pb-host__name pb-truncate">{name}</div>
          <div className="pb-host__status pb-truncate">
            <span className={`pb-dot ${online ? "" : "pb-dot--off"}`} aria-hidden />
            {status ?? (online ? "Online" : "Offline")}
            {detail != null && (
              <>
                {" · "}
                <span className="pb-mono">{detail}</span>
              </>
            )}
          </div>
        </div>
        {stats.length > 0 && (
          <div className="pb-hstats" aria-label="System load">
            {stats.map((s) => (
              <div className="pb-hstat" key={s.label}>
                <span className="pb-hstat__val">{s.value}</span>
                <span className="pb-hstat__cap">{s.label}</span>
              </div>
            ))}
          </div>
        )}
        {actions}
      </div>
    </header>
  );
}

/** One page: title, subtitle, content. */
export function View({ title, sub, wide, id, children }: { title: ReactNode; sub?: ReactNode; wide?: boolean; id?: string; children: ReactNode }) {
  const titleId = id ? `${id}-title` : undefined;
  return (
    <section className={`pb-view ${wide ? "pb-view--wide" : ""}`} aria-labelledby={titleId}>
      <div className="pb-view__head">
        <h1 className="pb-view__title" id={titleId}>
          {title}
        </h1>
        {sub && <p className="pb-view__sub">{sub}</p>}
      </div>
      {children}
    </section>
  );
}

/** Section heading with an optional muted suffix ("Home network · 192.168.1.0/24"). */
export function SectionTitle({ children, note }: { children: ReactNode; note?: ReactNode }) {
  return (
    <h2 className="pb-section-title">
      {children}
      {note && <span className="pb-muted"> · {note}</span>}
    </h2>
  );
}
