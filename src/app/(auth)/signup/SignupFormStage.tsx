"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "framer-motion";

function StageContent({ children, reducedMotion }: { children: ReactNode; reducedMotion: boolean }) {
  const present = useIsPresent();
  return (
    <motion.div
      initial={{ opacity: reducedMotion ? 1 : 0, y: reducedMotion ? 0 : 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: reducedMotion ? 1 : 0, y: reducedMotion ? 0 : -4 }}
      transition={{ duration: reducedMotion ? 0 : 0.18, ease: "easeOut" }}
      inert={!present || undefined}
      aria-hidden={!present || undefined}
      className="p-1"
    >
      {children}
    </motion.div>
  );
}

/** Crossfade stages while animating real height so the controls below don't jump. */
export function SignupFormStage({ stage, children }: { stage: string; children: ReactNode }) {
  const reducedMotion = !!useReducedMotion();
  const content = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | "auto">("auto");
  useEffect(() => {
    const node = content.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => setHeight(Math.ceil(entry.contentRect.height)));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    // The wrapper keeps the parent's spacing: the negative margin below (room for focus outlines) would cancel it.
    <div className="flow-root">
    <motion.div animate={{ height }} transition={{ duration: reducedMotion ? 0 : 0.24, ease: "easeOut" }} className="-m-1 overflow-hidden">
      <div ref={content}>
        <AnimatePresence initial={false} mode="wait">
          <StageContent key={stage} reducedMotion={reducedMotion}>{children}</StageContent>
        </AnimatePresence>
      </div>
    </motion.div>
    </div>
  );
}
