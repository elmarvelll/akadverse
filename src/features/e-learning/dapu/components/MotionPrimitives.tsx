"use client";

import { useId, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { panel } from "./PageParts";

const ease = [0.22, 1, 0.36, 1] as const;

export function MotionBar({ percent }: { percent: number }) {
  const still = useReducedMotion();
  return <motion.div initial={{ width: 0 }} animate={{ width: `${Math.max(0, Math.min(100, percent))}%` }} transition={{ duration: still ? 0 : 0.45, ease }} className="h-full rounded-full bg-blue-500" />;
}

export function MotionPage({ children, className = "space-y-6" }: { children: ReactNode; className?: string }) {
  const still = useReducedMotion();
  return <motion.div initial={false} animate={{ opacity: 1, y: 0 }} transition={{ duration: still ? 0 : 0.28, ease }} className={className}>{children}</motion.div>;
}

export function MotionSection({ children, className = "", delay = 0, label }: { children: ReactNode; className?: string; delay?: number; label?: string }) {
  const still = useReducedMotion();
  return <motion.section aria-label={label} initial={false} animate={{ opacity: 1, y: 0 }} transition={{ duration: still ? 0 : 0.28, delay: still ? 0 : delay, ease }} className={`${panel} shadow-[0_4px_22px_-14px_rgb(15_23_42/0.18)] ${className}`}>{children}</motion.section>;
}

// Keep the contents mounted so closing an editor does not discard entered values.
export function AnimatedDisclosure({ title, children, description, defaultOpen = false, className = "" }: { title: string; children: ReactNode; description?: string; defaultOpen?: boolean; className?: string }) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  const still = useReducedMotion();
  return <MotionSection label={title}>
    <h2><motion.button tabIndex={0} type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(value => !value)} whileTap={still ? undefined : { scale: 0.995 }} className="flex w-full items-center justify-between gap-4 rounded-lg text-left font-semibold text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600">
      <span>{title}</span><motion.span aria-hidden animate={{ rotate: open ? 180 : 0 }} transition={{ duration: still ? 0 : 0.2, ease }} className="flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-50 text-slate-500"><ChevronDown size={17} /></motion.span>
    </motion.button></h2>
    {description && <p className="mt-2 text-sm text-gray-500">{description}</p>}
    <motion.div id={id} initial={false} animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }} transition={{ duration: still ? 0 : 0.25, ease }} inert={!open} aria-hidden={!open} className="overflow-hidden">
      <div className={`pt-5 ${className}`}>{children}</div>
    </motion.div>
  </MotionSection>;
}

export function MotionSpinner({ label = "Loading" }: { label?: string }) {
  const still = useReducedMotion();
  return <motion.span aria-label={label} role="img" initial={{ rotate: 0 }} animate={{ rotate: still ? 0 : 360 }} transition={{ duration: still ? 0 : 0.85, repeat: still ? 0 : Infinity, ease: "linear" }} className="inline-block size-4 shrink-0 rounded-full border-2 border-current border-r-transparent" />;
}
