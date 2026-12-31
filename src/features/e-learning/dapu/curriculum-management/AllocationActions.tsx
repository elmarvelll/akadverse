"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronUp, Pause, Pencil, Play, Trash2 } from "lucide-react";
import MutationForm from "./MutationForm";

export default function AllocationActions({ curriculumId, allocationId, courseCode, isActive, editHref }: { curriculumId: string; allocationId: string; courseCode: string; isActive: boolean; editHref: string }) {
  const still = useReducedMotion();
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const open = position !== null;
  const close = () => { setPosition(null); trigger.current?.focus(); };

  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLAnchorElement>("a")?.focus();
    const outside = (event: PointerEvent) => {
      if (!panel.current?.contains(event.target as Node) && !trigger.current?.contains(event.target as Node)) setPosition(null);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); setPosition(null); trigger.current?.focus(); }
    };
    const blur = (event: FocusEvent) => {
      if (!panel.current?.contains(event.target as Node) && !trigger.current?.contains(event.target as Node)) setPosition(null);
    };
    const reposition = () => setPosition(null);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    document.addEventListener("focusin", blur);
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
      document.removeEventListener("focusin", blur);
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
    };
  }, [open]);

  return <div role="group" aria-label={`${courseCode} allocation actions`}>
    <motion.button ref={trigger} type="button" aria-expanded={open} aria-controls={id} whileTap={still ? undefined : { scale: 0.97 }} onClick={() => {
      if (open) { setPosition(null); return; }
      const rect = trigger.current!.getBoundingClientRect();
      setPosition({ left: Math.max(8, Math.min(rect.right - 192, window.innerWidth - 200)), top: Math.max(8, Math.min(rect.bottom + 8, window.innerHeight - 196)) });
    }} className="inline-flex min-h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
      Actions<motion.span aria-hidden animate={{ rotate: open ? 180 : 0 }} transition={{ duration: still ? 0 : 0.2 }}><ChevronUp size={14} /></motion.span>
    </motion.button>
    {typeof document !== "undefined" && createPortal(<AnimatePresence>{open && <motion.div key={id} id={id} ref={panel} role="group" aria-label={`${courseCode} actions`} initial={{ opacity: 0, y: still ? 0 : -6, scale: still ? 1 : 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: still ? 0 : -4, scale: still ? 1 : 0.98 }} transition={{ duration: still ? 0 : 0.18, ease: "easeOut" }} style={position!} className="fixed z-[100] w-48 space-y-1 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10 [&_form_button]:w-full [&_form_button]:justify-start [&_form_button]:border-transparent [&_form_button]:px-3 [&_form_button]:py-2">
      <Link href={editHref} onClick={() => setPosition(null)} className="flex min-h-9 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600"><Pencil size={14} aria-hidden />Edit</Link>
      <MutationForm operation={isActive ? "deactivate" : "activate"} curriculumId={curriculumId} label={isActive ? "Deactivate" : "Activate"} compact tone={isActive ? "amber" : "green"} icon={isActive ? <Pause size={14} aria-hidden /> : <Play size={14} aria-hidden />} className="m-0 min-w-0" onSuccess={close}>
        <input type="hidden" name="allocationId" value={allocationId} />
      </MutationForm>
      <div className="my-1 border-t border-slate-100" />
      <MutationForm operation="remove" curriculumId={curriculumId} label="Remove" compact tone="danger" icon={<Trash2 size={14} aria-hidden />} className="m-0 min-w-0" onSuccess={close} confirm="Remove this draft allocation? The underlying course will remain in Course Management.">
        <input type="hidden" name="allocationId" value={allocationId} />
      </MutationForm>
    </motion.div>}</AnimatePresence>, document.body)}
  </div>;
}
