"use client";
// A top bar button and the panel it opens, with one shared press, open and close animation. A click outside or Escape
// closes it. People who ask their device for less motion get a plain fade.
import { useCallback, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useDismiss } from "./useDismiss";

export default function TopBarPopover({ label, buttonClass, panelClass = "", onOpen, trigger, children }: {
  label: string;
  buttonClass: string;
  panelClass?: string;
  onOpen?: () => void;
  trigger: (open: boolean) => ReactNode;
  children: (close: () => void) => ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(rootRef, open, close);
  return (
    <MotionConfig reducedMotion="user">
      <div ref={rootRef} className="sm:relative">
        <motion.button type="button" aria-label={label} aria-expanded={open} onClick={() => { if (!open) onOpen?.(); setOpen(!open); }}
          whileTap={{ scale: 0.94 }} transition={{ type: "spring", stiffness: 500, damping: 22 }}
          className={`relative flex h-9 items-center rounded-xl transition-colors sm:h-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${open ? "bg-gray-200 text-gray-900" : "bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900"} ${buttonClass}`}>
          {trigger(open)}
        </motion.button>
        <AnimatePresence>
          {open && (
            <motion.div initial={{ opacity: 0, y: -8, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 420, damping: 30 } }}
              exit={{ opacity: 0, y: -4, scale: 0.97, transition: { duration: 0.12, ease: "easeIn" } }}
              className={`absolute inset-x-4 top-full z-40 mt-2 max-h-96 origin-top-right overflow-y-auto rounded-2xl border border-gray-200 bg-surface shadow-xl sm:left-auto sm:right-0 ${panelClass}`}>
              {children(close)}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
