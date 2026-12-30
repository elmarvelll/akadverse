"use client";

import { useActionState, useRef, useState, useTransition, type ReactNode } from "react";
import { useDapuAccess } from "@/features/e-learning/shared/components/DapuAccess";
import ConfirmationModal from "../components/ConfirmationModal";
import { curriculumMutation } from "./actions";
import { primary } from "../components/PageParts";
import { motion, useReducedMotion } from "framer-motion";
import { MotionSpinner } from "../components/MotionPrimitives";

export default function MutationForm({ operation, curriculumId, label, children, confirm, disabled = false, onSuccess, preserveValues = false, className = "space-y-3", compact = false, tone = "primary", icon }: { operation: string; curriculumId?: string; label: string; children?: ReactNode; confirm?: string; disabled?: boolean; onSuccess?: () => void; preserveValues?: boolean; className?: string; compact?: boolean; tone?: "primary" | "neutral" | "amber" | "green" | "danger"; icon?: ReactNode }) {
  const can = useDapuAccess();
  disabled = disabled || !can("MANAGE_CONFIGURATION");
  const still = useReducedMotion();
  const form = useRef<HTMLFormElement>(null);
  const [confirmation, setConfirmation] = useState<FormData | null>(null);
  const [confirmationError, setConfirmationError] = useState("");
  const [confirmPending, start] = useTransition();
  const [state, action, actionPending] = useActionState(async (previous: Awaited<ReturnType<typeof curriculumMutation>>, fd: FormData) => {
    const result = await curriculumMutation(previous, fd);
    setConfirmationError(result.error ?? "");
    if (!result.error) { setConfirmation(null); if (confirm && !preserveValues) form.current?.reset(); }
    if (result.message) onSuccess?.();
    return result;
  }, {});
  const pending = confirmPending || actionPending;
  const tones = {
    primary,
    neutral: "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
    amber: "border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100",
    green: "border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100",
    danger: "border border-red-200 bg-white text-red-700 hover:bg-red-50",
  };
  const buttonStyle = compact
    ? `inline-flex min-h-8 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50 ${tones[tone]}`
    : tones[tone];
  return <><form ref={form} action={action} className={className} onSubmit={event => { if (confirm) { event.preventDefault(); setConfirmationError(""); setConfirmation(new FormData(event.currentTarget)); } }} onResetCapture={event => {
    // The picker owns its values in React state. A native action reset can restore stale checkbox
    // defaults; cancel it (including dropdown reset listeners) and clear only after a saved allocation.
    if (preserveValues) { event.preventDefault(); event.stopPropagation(); }
  }}>
    <input type="hidden" name="operation" value={operation} />
    <input type="hidden" name="curriculumId" value={curriculumId ?? ""} />
    <fieldset disabled={pending} className={compact ? "min-w-0" : "min-w-0 space-y-3"}>{children}<motion.button tabIndex={0} aria-label={pending ? "Saving…" : label} aria-busy={pending} whileHover={still || pending || disabled ? undefined : { y: -1 }} whileTap={still ? undefined : { scale: 0.98 }} className={`${buttonStyle} disabled:opacity-50`} disabled={pending || disabled}>{pending ? <MotionSpinner label="Saving" /> : icon}{pending && !compact ? "Saving…" : label}</motion.button></fieldset>
    {state.error && <p role="alert" className={`whitespace-pre-line text-red-700 ${compact ? "mt-2 max-w-52 break-words text-xs" : "text-sm"}`}>{state.error}</p>}
    {state.message && <p role="status" className={compact ? "sr-only" : "text-sm text-green-700"}>{state.message}</p>}
  </form><ConfirmationModal open={!!confirmation} title={label} description={confirm} confirmLabel={label} pending={pending} destructive={tone === "danger"} error={confirmationError} onClose={() => { if (!pending) setConfirmation(null); }} onConfirm={() => { if (confirmation) start(() => action(confirmation)); }} /></>;
}
