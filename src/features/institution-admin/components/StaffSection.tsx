"use client";
// Staff approvals for the institution admin (roles plan, phase 5): DAPU, and lecturers whose department has no HOD.
import { useCallback, useEffect, useState } from "react";
import api from "@/lib/http/axios";
import { Notice, Section, inputClass, messageOf, primaryButton, secondaryButton } from "./ui";

interface Pending {
  userId: string; createdAt: string; canDecide: boolean; waitingFor: string | null;
  user: { firstName: string; lastName: string; email: string; role: string };
  department: { name: string; code: string } | null;
}
interface Decision { id: string; decision: "approved" | "rejected"; reason: string | null; at: string; applicant: string; decidedBy: string }

const fmt = (value: string) => new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(new Date(value));

export default function StaffSection() {
  const [pending, setPending] = useState<Pending[] | null>(null);
  const [history, setHistory] = useState<Decision[]>([]);
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [rejecting, setRejecting] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    try {
      const { data } = await api.get<{ pending: Pending[]; history: Decision[] }>("/institution-admin/staff");
      setPending(data.pending); setHistory(data.history);
    } catch (err) { setError(messageOf(err)); setPending([]); }
  }, []);
  // First load: state is set in the request's callback, not during the effect.
  useEffect(() => {
    api.get<{ pending: Pending[]; history: Decision[] }>("/institution-admin/staff")
      .then(({ data }) => { setPending(data.pending); setHistory(data.history); })
      .catch((err) => { setError(messageOf(err)); setPending([]); });
  }, []);

  async function decide(row: Pending, action: "approve" | "reject") {
    setBusy(`${action}-${row.userId}`); setError(""); setNotice("");
    try {
      await api.post(`/institution-admin/staff/${row.userId}`, { action, reason: reasons[row.userId] ?? "" });
      setNotice(`${row.user.firstName} ${row.user.lastName} was ${action === "approve" ? "approved" : "rejected"} and has been emailed.`);
      setRejecting("");
      await load();
    } catch (err) { setError(messageOf(err)); } finally { setBusy(""); }
  }

  return (
    <Section id="staff" title="Staff approvals" description="You approve DAPU, and lecturers whose department has no HOD yet. Once DAPU appoints a HOD, that HOD approves their department's lecturers.">
      <div className="space-y-3">
        <Notice kind="error">{error}</Notice>
        <Notice kind="success">{notice}</Notice>
        {pending === null ? <p role="status" className="text-sm text-gray-500">Loading…</p> : pending.length === 0 ? (
          <p className="text-sm text-gray-500">Nobody is waiting for approval.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {pending.map((row) => (
              <li key={row.userId} className="space-y-2 py-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <span>
                    <span className="block text-sm font-medium text-gray-900">{row.user.firstName} {row.user.lastName} · {row.user.role === "dapu" ? "DAPU" : "Lecturer"}</span>
                    <span className="text-sm text-gray-500">{row.user.email}{row.department ? ` · ${row.department.name}` : ""} · signed up {fmt(row.createdAt)}</span>
                  </span>
                  {row.canDecide ? (
                    <span className="flex flex-wrap gap-2">
                      <button type="button" className={primaryButton} disabled={!!busy} onClick={() => void decide(row, "approve")}>{busy === `approve-${row.userId}` ? "Approving…" : "Approve"}</button>
                      <button type="button" className={secondaryButton} disabled={!!busy} onClick={() => setRejecting(rejecting === row.userId ? "" : row.userId)}>Reject…</button>
                    </span>
                  ) : <span className="text-sm text-gray-500">Waiting for {row.waitingFor}</span>}
                </div>
                {rejecting === row.userId && (
                  <div className="space-y-2 rounded-xl bg-gray-50 p-3">
                    <label htmlFor={`reject-${row.userId}`} className="block text-sm font-medium text-gray-800">Reason they&apos;ll read</label>
                    <textarea id={`reject-${row.userId}`} className={inputClass} rows={2} maxLength={500} placeholder="For example: not a member of staff here."
                      value={reasons[row.userId] ?? ""} onChange={(event) => setReasons({ ...reasons, [row.userId]: event.target.value })} />
                    <button type="button" className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60" disabled={!!busy} onClick={() => void decide(row, "reject")}>
                      {busy === `reject-${row.userId}` ? "Rejecting…" : "Reject"}
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
        {history.length > 0 && (
          <details className="pt-2">
            <summary className="cursor-pointer text-sm font-medium text-gray-700">Recent decisions ({history.length})</summary>
            <ul className="mt-2 divide-y divide-gray-100 text-sm">
              {history.map((item) => <li key={item.id} className="py-2 text-gray-700"><strong>{item.applicant}</strong> {item.decision} by {item.decidedBy} on {fmt(item.at)}{item.reason ? ` — “${item.reason}”` : ""}</li>)}
            </ul>
          </details>
        )}
      </div>
    </Section>
  );
}
