"use client";
import { useEffect, useId, useRef, type ReactNode } from "react";

/** Stays inside the page's markup, so it has the area's light or dark colours. Escape closes it unless it is `busy`. */
export default function Dialog({ title, busy, onClose, children }: { title: string; busy: boolean; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const element = dialog.current;
    if (!element?.open) element?.showModal();
    return () => element?.close();
  }, []);
  return (
    <dialog ref={dialog} aria-labelledby={id} onCancel={(event) => { if (event.target !== event.currentTarget) return; event.preventDefault(); if (!busy) onClose(); }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[min(32rem,calc(100%-2rem))] overflow-y-auto rounded-2xl border border-gray-200 bg-surface p-5 text-gray-900 shadow-2xl backdrop:bg-black/50 sm:p-6">
      <h2 id={id} className="text-xl font-semibold">{title}</h2>
      {children}
    </dialog>
  );
}
