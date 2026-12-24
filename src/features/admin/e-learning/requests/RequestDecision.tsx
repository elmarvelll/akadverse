"use client";
// The checks a super admin ticks, and approve / reject (with the reason the requester reads). After approval:
// resend the set-password link. In development the link is shown here so it can be tried without email.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import api from "@/lib/http/axios";
import { inputClass, primaryButtonClass, secondaryButtonClass } from "@/features/institutions/institution-management/components/styles";

const CHECKS = [
  ["phoned", "I phoned the number on the university's official website and confirmed this person and request."],
  ["letter", "The letter is on letterhead, names this person, and is signed by the Registrar or Vice-Chancellor."],
  ["staffId", "The staff ID card matches the name and staff ID number."],
  ["nucLicence", "The NUC licence is valid (private universities only)."],
  ["notSchoolEmail", "The login email is not a university address."],
] as const;
const messageOf = (err: unknown) => (isAxiosError<{ error?: string }>(err) && err.response?.data?.error) || "Something went wrong. Please try again.";

export default function RequestDecision({ id, isPrivate, approved = false }: { id: string; isPrivate: boolean; approved?: boolean }) {
  const router = useRouter();
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [devLink, setDevLink] = useState("");
  const [notice, setNotice] = useState("");
  const needed = CHECKS.filter(([key]) => key !== "nucLicence" || isPrivate);
  const allTicked = needed.every(([key]) => checks[key]);

  const send = async (body: Record<string, unknown>, done: string) => {
    setBusy(true); setError(""); setNotice("");
    try {
      const { data } = await api.post<{ devLink?: string }>(`/admin/institution-requests/${id}`, body);
      setDevLink(data.devLink ?? ""); setNotice(done);
      router.refresh();
    } catch (err) { setError(messageOf(err)); }
    finally { setBusy(false); }
  };

  return (
    <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-5">
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
      {devLink && <p className="break-all rounded-lg bg-gray-50 p-3 text-sm">Development only, set-password link: <a href={devLink} className="text-blue-600">{devLink}</a></p>}
      {approved ? (
        <div>
          <h2 className="font-semibold">Set-password link</h2>
          <p className="mt-1 text-sm text-gray-500">Send a new link if the admin&apos;s expired (after 48 hours) or was lost. The old link stops working.</p>
          <button type="button" className={`${secondaryButtonClass} mt-3`} disabled={busy} onClick={() => send({ action: "resend-link" }, "A new link was emailed.")}>Resend link</button>
        </div>
      ) : (
        <>
          <fieldset disabled={busy} className="space-y-2">
            <legend className="mb-2 font-semibold">What you checked</legend>
            {needed.map(([key, label]) => (
              <label key={key} className="flex items-start gap-3 text-sm">
                <input type="checkbox" className="mt-1" checked={!!checks[key]} onChange={(e) => setChecks((prev) => ({ ...prev, [key]: e.target.checked }))} />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>
          <button type="button" className={primaryButtonClass} disabled={busy || !allTicked} onClick={() => { if (window.confirm("Approve this university? This creates its admin account and emails a set-password link.")) void send({ action: "approve", checks }, "Approved. The admin was emailed a set-password link."); }}>Approve</button>
          {!allTicked && <p className="text-xs text-gray-500">Tick every check to approve.</p>}
          <div className="border-t border-gray-100 pt-4">
            <label htmlFor="reject-reason" className="block text-sm font-medium">Reason for rejecting</label>
            <textarea id="reject-reason" className={inputClass} rows={3} maxLength={1000} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="For example: the letter isn't signed by the Registrar or Vice-Chancellor." />
            <p className="mt-1 text-xs text-gray-500">The requester reads this and can fix the request and send it again. 10 to 1,000 characters.</p>
            <button type="button" className={`${secondaryButtonClass} mt-3`} disabled={busy || reason.trim().length < 10} onClick={() => void send({ action: "reject", checks, reason }, "Rejected. The requester was emailed the reason.")}>Reject</button>
          </div>
        </>
      )}
    </section>
  );
}
