"use client";

import { useEffect, useId, useRef, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MotionSpinner } from "./MotionPrimitives";
import { primary } from "./PageParts";
import { useAdminTheme } from "@/features/institution-admin/components/theme";

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

// Native dialog supplies the focus trap, inert background and focus restoration shared by academic confirmations.
export default function ConfirmationModal({ open, title, description, children, confirmLabel = "Confirm", cancelLabel = "Cancel", destructive = false, pending = false, error, onClose, onConfirm }: { open: boolean; title: string; description?: string; children?: ReactNode; confirmLabel?: string; cancelLabel?: string; destructive?: boolean; pending?: boolean; error?: string; onClose: () => void; onConfirm: () => void | Promise<void> }) {
  const mounted = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  const dialog = useRef<HTMLDialogElement>(null);
  const isOpen = useRef(open);
  const id = useId();
  const still = useReducedMotion();
  const { dark } = useAdminTheme();
  useEffect(() => {
    isOpen.current = open;
    if (open) dialog.current?.showModal();
  }, [open, mounted]);
  if (!mounted) return null;
  return createPortal(<dialog ref={dialog} data-theme={dark ? "dark" : "light"} inert={!open} aria-labelledby={id} aria-describedby={description ? `${id}-description` : undefined} onCancel={event => { event.preventDefault(); if (!pending) onClose(); }} className="dapu-theme dapu-confirmation fixed inset-0 m-auto max-h-[90dvh] w-[min(36rem,calc(100%-2rem))] overflow-auto rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/40">
    <AnimatePresence initial={false} onExitComplete={() => { if (!isOpen.current) dialog.current?.close(); }}>{open && <motion.div key="confirmation" initial={{ opacity: 0, y: still ? 0 : 12, scale: still ? 1 : 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: still ? 0 : 8, scale: still ? 1 : 0.98 }} transition={{ duration: still ? 0 : 0.2 }} className="space-y-5 p-6">
      <h2 id={id} className="text-lg font-semibold">{title}</h2>
      {description && <p id={`${id}-description`} className="dapu-confirmation-description text-sm leading-6 text-gray-700">{description}</p>}
      {children}
      {error && <p role="alert" className="whitespace-pre-line text-sm text-red-700">{error}</p>}
      <div className="flex flex-wrap justify-end gap-3"><button type="button" disabled={pending} onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold disabled:opacity-50">{cancelLabel}</button><button type="button" disabled={pending} onClick={() => void onConfirm()} className={`${primary} ${destructive ? "bg-red-700 hover:bg-red-800" : ""} disabled:opacity-50`}>{pending && <MotionSpinner label="Saving" />}{pending ? "Saving…" : confirmLabel}</button></div>
    </motion.div>}</AnimatePresence>
  </dialog>, document.body);
}
