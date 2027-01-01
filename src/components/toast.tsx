"use client";
// Toast notifications: small cards at the top right that say how an action went. Call `toast.success(...)` (or info,
// warning, error) from anywhere in the browser; one <Toaster /> in the area's layout shows them.
//
// A toast closes by itself after 5 seconds, but not while the pointer or keyboard focus is on it. Toasts with the same
// `id` replace each other: give every form its own, and a saved message takes the place of the error before it.
import { useEffect, useState, useSyncExternalStore, type ReactNode, type Ref } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CircleAlert, CircleCheck, Info, TriangleAlert, X, type LucideIcon } from "lucide-react";

type Kind = "success" | "info" | "warning" | "error";
type Action = { label: string } & ({ href: string } | { onClick: () => void });
interface Options { id?: string; description?: ReactNode; action?: Action }
interface Toast extends Options { key: number; kind: Kind; title: string }

const MAX_SHOWN = 4;
const SHOWN_MS = 5000;
const NONE: Toast[] = [];

let toasts = NONE;
let lastKey = 0;
const listeners = new Set<() => void>();
function update(next: Toast[]) { toasts = next; listeners.forEach((listener) => listener()); }
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };

const show = (kind: Kind) => (title: string, options: Options = {}) => {
  const others = toasts.filter((item) => !options.id || item.id !== options.id);
  update([{ ...options, kind, title, key: ++lastKey }, ...others].slice(0, MAX_SHOWN));
};
const dismiss = (key: number) => update(toasts.filter((item) => item.key !== key));

export const toast = { success: show("success"), info: show("info"), warning: show("warning"), error: show("error"),
  /** Takes away the toast with this id, when what it says is no longer true. */
  dismiss: (id: string) => update(toasts.filter((item) => item.id !== id)) };

const ICON: Record<Kind, { Icon: LucideIcon; color: string }> = {
  success: { Icon: CircleCheck, color: "text-green-600" },
  info: { Icon: Info, color: "text-blue-600" },
  warning: { Icon: TriangleAlert, color: "text-orange-600" },
  error: { Icon: CircleAlert, color: "text-red-600" },
};

const focus = "rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";

// `ref` lets the list below move the other toasts up while this one leaves.
function ToastCard({ item, ref }: { item: Toast; ref?: Ref<HTMLLIElement> }) {
  const { key, kind, title, description, action } = item;
  const { Icon, color } = ICON[kind];
  const still = useReducedMotion();
  const [held, setHeld] = useState(false);
  const close = () => dismiss(key);

  useEffect(() => {
    if (held) return;
    const timer = setTimeout(() => dismiss(key), SHOWN_MS);
    return () => clearTimeout(timer);
  }, [key, held]);

  const actionClass = `font-medium ${kind === "error" ? "text-red-600 hover:text-red-700" : "text-blue-600 hover:text-blue-700"} ${focus}`;
  return (
    <motion.li ref={ref} layout={still ? false : "position"}
      initial={still ? { opacity: 0 } : { opacity: 0, x: 32 }} animate={{ opacity: 1, x: 0 }} exit={still ? { opacity: 0 } : { opacity: 0, x: 32 }} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}
      className="pointer-events-auto flex items-start gap-3 rounded-lg border border-gray-200/70 bg-surface/95 p-4 shadow-[0_8px_24px_-6px_rgb(0_0_0/0.14),0_2px_6px_-2px_rgb(0_0_0/0.06)] backdrop-blur-md">
      <Icon size={22} strokeWidth={1.9} aria-hidden className={`mt-px shrink-0 ${color}`} />
      <div role={kind === "error" ? "alert" : "status"} className="min-w-0 flex-1">
        <p className="text-[15px] leading-6 text-gray-900">{title}</p>
        {description && <div className="break-words text-sm leading-[1.4] text-gray-600">{description}</div>}
        {action && (
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
            {"href" in action
              ? <Link href={action.href} className={actionClass} onClick={close}>{action.label}</Link>
              : <button type="button" className={actionClass} onClick={() => { close(); action.onClick(); }}>{action.label}</button>}
            <button type="button" className={`text-gray-500 hover:text-gray-800 ${focus}`} onClick={close}>Dismiss</button>
          </div>
        )}
      </div>
      <button type="button" aria-label="Close notification" onClick={close} className={`-mr-1 -mt-1 shrink-0 p-1.5 text-gray-500 transition-colors hover:text-gray-900 ${focus}`}><X size={18} strokeWidth={1.75} aria-hidden /></button>
    </motion.li>
  );
}

/** Where toasts appear: under the top bar at the right, or across the screen on phones. The newest is on top. */
export function Toaster() {
  const items = useSyncExternalStore(subscribe, () => toasts, () => NONE);
  return (
    <ul aria-label="Notifications" className="pointer-events-none fixed inset-x-4 top-[88px] z-50 flex flex-col gap-3 sm:left-auto sm:right-6 sm:w-[360px]">
      <AnimatePresence initial={false} mode="popLayout">
        {items.map((item) => <ToastCard key={item.key} item={item} />)}
      </AnimatePresence>
    </ul>
  );
}
