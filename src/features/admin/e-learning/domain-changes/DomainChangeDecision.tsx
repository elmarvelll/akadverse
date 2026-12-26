"use client";
// Approve, or reject with the reason the university reads.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import api from "@/lib/http/axios";
import { inputClass, primaryButtonClass, secondaryButtonClass } from "@/features/institutions/institution-management/components/styles";

export default function DomainChangeDecision({ id, university, domain }: { id: string; university: string; domain: string }) {
  const router = useRouter();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const send = async (body: Record<string, unknown>) => {
    setBusy(true); setError("");
    try {
      await api.post(`/admin/domain-changes/${id}`, body);
      router.refresh();
    } catch (err) {
      setError((isAxiosError<{ error?: string }>(err) && err.response?.data?.error) || "Something went wrong. Please try again.");
    } finally { setBusy(false); }
  };

  return (
    <div className="mt-4">
      {error && <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {rejecting ? (
        <div>
          <label htmlFor={`reason-${id}`} className="block text-sm font-medium">Reason for rejecting</label>
          <textarea id={`reason-${id}`} className={inputClass} rows={2} maxLength={1000} value={reason} onChange={(event) => setReason(event.target.value)} placeholder="e.g. This domain isn't on your official website." />
          <p className="mt-1 text-xs text-gray-500">The university reads this. At least 10 characters.</p>
          <div className="mt-3 flex gap-2">
            <button type="button" className={primaryButtonClass} disabled={busy || reason.trim().length < 10} onClick={() => void send({ action: "reject", reason })}>Reject change</button>
            <button type="button" className={secondaryButtonClass} disabled={busy} onClick={() => setRejecting(false)}>Back</button>
          </div>
        </div>
      ) : (
        <div className="flex gap-2">
          <button type="button" className={primaryButtonClass} disabled={busy} onClick={() => { if (window.confirm(`Change ${university}'s domain to ${domain}? New sign-ups will use it straight away.`)) void send({ action: "approve" }); }}>Approve</button>
          <button type="button" className={secondaryButtonClass} disabled={busy} onClick={() => setRejecting(true)}>Reject</button>
        </div>
      )}
    </div>
  );
}
