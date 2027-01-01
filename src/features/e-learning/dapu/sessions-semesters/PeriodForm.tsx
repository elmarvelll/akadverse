"use client";
import { useState, useTransition, type ReactNode } from "react";
import { academicPeriodAction } from "./actions";
import { useDapuAccess } from "@/features/e-learning/shared/components/DapuAccess";
import ConfirmationModal from "../components/ConfirmationModal";
import { primary } from "../components/PageParts";
import { MotionSpinner } from "../components/MotionPrimitives";

export default function PeriodForm({ children, operation, sessionId, semesterId, label, confirmation, description, comparison, disabled = false, destructive = false, hideAction = false }: { children?: ReactNode; operation: string; sessionId?: string; semesterId?: string; label: string; confirmation?: string; description?: string; comparison?: { start: string; end: string }; disabled?: boolean; destructive?: boolean; hideAction?: boolean }) {
  const can=useDapuAccess();
  disabled=disabled||!can("MANAGE_SEMESTERS");
  const [fd, setFd] = useState<FormData | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();
  function save(data: FormData) { start(async () => { const result = await academicPeriodAction(data); setError(result.error ?? ""); setMessage(result.message ?? ""); if (!result.error) setFd(null); }); }
  return <form className="space-y-4" onSubmit={event => { event.preventDefault(); if(disabled)return; const data = new FormData(event.currentTarget); setError(""); setMessage(""); if (confirmation) setFd(data); else save(data); }}>
    <input type="hidden" name="operation" value={operation} /><input type="hidden" name="sessionId" value={sessionId ?? ""} /><input type="hidden" name="semesterId" value={semesterId ?? ""} />
    <fieldset disabled={pending || disabled} className="min-w-0 space-y-4">{children}{!hideAction && <button className={`${primary} disabled:opacity-50`} disabled={pending || disabled}>{pending && <MotionSpinner label="Saving" />}{pending ? "Saving…" : label}</button>}</fieldset>
    {!fd && error && <p role="alert" className="whitespace-pre-line text-sm text-red-700">{error}</p>}{message && <p role="status" className="text-sm text-emerald-700">{message}</p>}
    <ConfirmationModal open={!!fd} title={confirmation ?? label} description={description} confirmLabel={label} destructive={destructive} pending={pending} error={error} onClose={() => { setFd(null); setError(""); }} onConfirm={() => { if (fd) save(fd); }}>
      {comparison && fd && <table className="w-full text-left text-sm"><thead><tr><th className="p-2">Date</th><th className="p-2">Previous</th><th className="p-2">New</th></tr></thead><tbody>{(["start", "end"] as const).map(key => { const next = String(fd.get(`${key}Date`) ?? ""); return <tr key={key}><th className="p-2 capitalize">{key}</th><td className="p-2">{comparison[key] || "Not configured"}</td><td className={`p-2 ${next !== comparison[key] ? "bg-blue-50 font-semibold text-blue-800" : ""}`}>{next}</td></tr>; })}</tbody></table>}
    </ConfirmationModal>
  </form>;
}
