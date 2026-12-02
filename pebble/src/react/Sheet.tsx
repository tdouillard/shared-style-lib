import { useEffect, useId, useRef, type ReactNode } from "react";
import { Icon } from "./Icon.tsx";

/**
 * Modal bottom sheet (centred dialog ≥768px) on a native <dialog>: focus trap, Esc and backdrop click close it,
 * and focus goes back to whatever was focused before it opened.
 */
export function Sheet({
  open,
  onClose,
  title,
  sub,
  icon,
  actions,
  children,
  closeLabel = "Close",
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  sub?: ReactNode;
  /** Shown left of the title (an <AppIcon large/>…). */
  icon?: ReactNode;
  /** Bottom buttons (stacked, full width). */
  actions?: ReactNode;
  children?: ReactNode;
  closeLabel?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const openRef = useRef(open);
  openRef.current = open;
  const titleId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      returnTo.current = document.activeElement as HTMLElement | null;
      d.showModal();
      requestAnimationFrame(() => {
        const first = d.querySelector<HTMLElement>(".pb-sheet__actions .pb-btn:not(:disabled)") ?? d.querySelector<HTMLElement>(".pb-close");
        first?.focus();
      });
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const closed = () => {
      const back = returnTo.current;
      returnTo.current = null;
      if (back?.isConnected) back.focus();
      if (openRef.current) onCloseRef.current(); // closed by the browser (form method=dialog…), not by `open`
    };
    const cancel = (e: Event) => {
      e.preventDefault(); // let React own the open state
      onCloseRef.current();
    };
    d.addEventListener("close", closed);
    d.addEventListener("cancel", cancel);
    return () => {
      d.removeEventListener("close", closed);
      d.removeEventListener("cancel", cancel);
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className="pb-sheet"
      aria-labelledby={titleId}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose(); // backdrop
      }}
    >
      <div className="pb-sheet__body">
        <div className="pb-grabber" aria-hidden />
        <div className="pb-sheet__head">
          {icon}
          <div className="pb-fill">
            <h2 className="pb-sheet__title" id={titleId}>
              {title}
            </h2>
            {sub != null && <div className="pb-sheet__sub pb-truncate">{sub}</div>}
          </div>
          <button type="button" className="pb-close" aria-label={closeLabel} onClick={onClose}>
            <Icon name="x" />
          </button>
        </div>
        {children}
        {actions && <div className="pb-sheet__actions">{actions}</div>}
      </div>
    </dialog>
  );
}

/** Labelled block inside a sheet. */
export function SheetSection({ label, children }: { label?: ReactNode; children: ReactNode }) {
  return (
    <div className="pb-sheet__section">
      {label && <p className="pb-eyebrow">{label}</p>}
      {children}
    </div>
  );
}
