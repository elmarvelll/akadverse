// The live answer to "can this email (or school) be used?" on /onboard: a spinner, tick or cross inside the field, and the reason
// under it when it can't. Everything eases in and out; people who ask their device for less motion get instant changes.

"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { SpinnerIcon } from "@/features/auth/shared/components/icons";

export type CheckState = "idle" | "checking" | "ok" | "problem";
const EASE = [0.22, 1, 0.36, 1] as const; // quick start, soft landing

export function FieldCheckIcon({ state }: { state: CheckState }) {
  const still = !!useReducedMotion();
  const pop = { type: "spring" as const, stiffness: 420, damping: 26 };
  return (
    // The icons share one spot, so one fades out while the next grows in.
    <span aria-hidden="true" className="relative mr-3.5 h-5 w-5 shrink-0">
      <AnimatePresence initial={false}>
        {state !== "idle" && (
          <motion.span key={state} className={`absolute inset-0 grid place-items-center rounded-full ${state === "ok" ? "bg-[var(--akv-success-bg)] text-[var(--akv-success-ink)]" : state === "problem" ? "bg-[var(--akv-danger-bg)] text-[var(--akv-danger-ink)]" : "text-[var(--akv-ink-3)]"}`}
            initial={{ opacity: 0, scale: still ? 1 : 0.4 }}
            animate={{ opacity: 1, scale: 1, transition: still ? { duration: 0 } : { scale: pop, opacity: { duration: 0.15 } } }}
            exit={{ opacity: 0, scale: still ? 1 : 0.6, transition: { duration: still ? 0 : 0.15 } }}>
            {state === "checking" ? <SpinnerIcon size={16} /> : (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.25" strokeLinecap="round" strokeLinejoin="round">
                {/* The strokes draw themselves once the circle is in. */}
                {(state === "ok" ? ["M4.5 12.5 10 18 19.5 7"] : ["M6 6 18 18", "M18 6 6 18"]).map((d, index) => (
                  <motion.path key={d} d={d} initial={{ pathLength: still ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: still ? 0 : 0.25, delay: still ? 0 : 0.08 + index * 0.08, ease: "easeOut" }} />
                ))}
              </svg>
            )}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

export function FieldCheckMessage({ id, state, problem, okText }: { id: string; okText: string; state: CheckState; problem: string | null }) {
  const still = !!useReducedMotion();
  return (
    <div id={id} role="status">
      {/* The tick has no words on screen, so screen readers get them here. */}
      {state === "ok" && <span className="sr-only">{okText}</span>}
      <AnimatePresence initial={false}>
        {problem && (
          <motion.div key="problem" className="overflow-hidden" initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1, transition: { height: { duration: still ? 0 : 0.32, ease: EASE }, opacity: { duration: still ? 0 : 0.25, delay: still ? 0 : 0.06 } } }}
            exit={{ height: 0, opacity: 0, transition: { height: { duration: still ? 0 : 0.26, ease: EASE }, opacity: { duration: still ? 0 : 0.12 } } }}>
            <p className="pt-1.5 text-[13px] text-[var(--akv-danger-ink)]">{problem}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
