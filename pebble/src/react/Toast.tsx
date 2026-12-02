import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { IconName } from "../icons.ts";
import { Icon } from "./Icon.tsx";

export interface ToastOptions {
  tone?: "default" | "bad";
  icon?: IconName | null;
  /** ms on screen. Default 2600. */
  duration?: number;
}

type ShowToast = (message: ReactNode, opts?: ToastOptions) => void;

const ToastContext = createContext<ShowToast>(() => {});

/** `const toast = useToast(); toast("Moved Chrome to TV")`. Needs a <ToastProvider> above. */
export function useToast(): ShowToast {
  return useContext(ToastContext);
}

interface Current {
  id: number;
  message: ReactNode;
  opts: ToastOptions;
  leaving: boolean;
}

/**
 * Holds the single toast of the app (a new one replaces the current one).
 * `full`: centre on the window instead of on the content column (pages without the side menu).
 */
export function ToastProvider({ children, full }: { children: ReactNode; full?: boolean }) {
  const [cur, setCur] = useState<Current | null>(null);
  const seq = useRef(0);

  const show = useCallback<ShowToast>((message, opts = {}) => {
    seq.current += 1;
    setCur({ id: seq.current, message, opts, leaving: false });
  }, []);

  useEffect(() => {
    if (!cur) return;
    if (cur.leaving) {
      const t = setTimeout(() => setCur((c) => (c?.id === cur.id ? null : c)), 180);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setCur((c) => (c?.id === cur.id ? { ...c, leaving: true } : c)), cur.opts.duration ?? 2600);
    return () => clearTimeout(t);
  }, [cur]);

  const tone = cur?.opts.tone === "bad" ? "pb-toast--bad" : "";
  const icon = cur?.opts.icon === undefined ? (cur?.opts.tone === "bad" ? "alert" : "check") : cur.opts.icon;
  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className={`pb-toast ${tone} ${full ? "pb-toast--full" : ""} ${cur ? (cur.leaving ? "is-hide" : "is-show") : ""}`} role="status" aria-live="polite" hidden={!cur} key={cur?.id}>
        {icon && <Icon name={icon} />}
        <span>{cur?.message}</span>
      </div>
    </ToastContext.Provider>
  );
}
