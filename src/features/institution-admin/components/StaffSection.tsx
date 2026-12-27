"use client";
// Staff approvals for the institution admin (roles plan, phase 5): DAPU, and lecturers whose department has no HOD.
import { useCallback, useEffect, useState } from "react";
import { UserCheck } from "lucide-react";
import api from "@/lib/http/axios";
import { toast } from "@/components/toast";
import { STAFF_CHANGED_EVENT } from "./pages";
import { RowBones } from "./Skeletons";
import { Busy, Card, Empty, Initials, LoadFailed, Page, Pill, dangerButton, inputClass, loadFailed, messageOf, primaryButton, secondaryButton } from "./ui";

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
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get<{ pending: Pending[]; history: Decision[] }>("/institution-admin/staff");
      setPending(data.pending); setHistory(data.history); setFailed(false);
    } catch (err) { setFailed(true); setPending([]); loadFailed("staff approvals", err); }
  }, []);
  // First load: state is set in the request's callback, not during the effect.
  useEffect(() => {
    api.get<{ pending: Pending[]; history: Decision[] }>("/institution-admin/staff")
      .then(({ data }) => { setPending(data.pending); setHistory(data.history); })
      .catch((err) => { setFailed(true); setPending([]); loadFailed("staff approvals", err); });
  }, []);

  async function decide(row: Pending, action: "approve" | "reject") {
    setBusy(`${action}-${row.userId}`);
    try {
      await api.post(`/institution-admin/staff/${row.userId}`, { action, reason: reasons[row.userId] ?? "" });
      toast.success(action === "approve" ? "Staff member approved" : "Staff member rejected", { id: "staff", description: `${row.user.firstName} ${row.user.lastName} has been emailed.` });
      setRejecting("");
      window.dispatchEvent(new Event(STAFF_CHANGED_EVENT));
      await load();
    } catch (err) { toast.error(action === "approve" ? "Not approved" : "Not rejected", { id: "staff", description: messageOf(err) }); } finally { setBusy(""); }
  }

  return (
    <Page title="Staff approvals" description="You approve DAPU, and lecturers whose department has no HOD yet. Once DAPU appoints a HOD, that HOD approves their department's lecturers.">
      <Card id="waiting" title="Waiting for approval" description="They can't use AkadVerse until someone approves them." side={!!pending?.length && <Pill color="orange">{pending.length} waiting</Pill>}>
        {pending === null ? <div role="status"><span className="sr-only">Loading…</span><RowBones rows={4} /></div> : failed ? <LoadFailed onRetry={() => void load()} /> : pending.length === 0 ? (
          <Empty icon={UserCheck} title="Nobody is waiting for approval">New lecturers and DAPU appear here after they sign up.</Empty>
        ) : (
          <ul>
            {pending.map((row) => {
              const name = `${row.user.firstName} ${row.user.lastName}`;
              return (
                <li key={row.userId} className="border-b border-gray-200 py-5 last:border-b-0">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-3 sm:flex-nowrap">
                    <Initials name={name} />
                    <div className="min-w-0 basis-[calc(100%-3.5rem)] sm:flex-1">
                      <h3 className="font-semibold text-gray-900">{name} <span className="ml-1 text-sm font-normal text-gray-500">{row.user.role === "dapu" ? "DAPU" : "Lecturer"}</span></h3>
                      <p className="mt-1 break-words text-sm text-gray-600">{row.user.email}{row.department ? ` · ${row.department.name}` : ""} · signed up {fmt(row.createdAt)}</p>
                    </div>
                    {row.canDecide ? (
                      <div className="ml-14 flex shrink-0 flex-wrap gap-2.5 sm:ml-0">
                        <button type="button" className={secondaryButton} disabled={!!busy} onClick={() => setRejecting(rejecting === row.userId ? "" : row.userId)}>Reject…</button>
                        <button type="button" className={primaryButton} disabled={!!busy} onClick={() => void decide(row, "approve")}>{busy === `approve-${row.userId}` ? <Busy>Approving…</Busy> : "Approve"}</button>
                      </div>
                    ) : <span className="ml-14 text-sm text-gray-500 sm:ml-0">Waiting for {row.waitingFor}</span>}
                  </div>
                  {rejecting === row.userId && (
                    <div className="mt-4 space-y-3 rounded-2xl bg-gray-50 p-4 sm:p-5">
                      <label htmlFor={`reject-${row.userId}`} className="block text-sm font-medium text-gray-800">Reason they&apos;ll read</label>
                      <textarea id={`reject-${row.userId}`} className={inputClass} rows={2} maxLength={500} placeholder="e.g. Not a member of staff here."
                        value={reasons[row.userId] ?? ""} onChange={(event) => setReasons({ ...reasons, [row.userId]: event.target.value })} />
                      <button type="button" className={dangerButton} disabled={!!busy} onClick={() => void decide(row, "reject")}>{busy === `reject-${row.userId}` ? <Busy>Rejecting…</Busy> : "Reject"}</button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>
      {history.length > 0 && (
        <Card id="decisions" title="Recent decisions" description={`The last ${history.length === 1 ? "one" : history.length}, newest first`}>
          <ul className="-mx-5 max-h-[30rem] overflow-y-auto px-5 sm:-mx-6 sm:px-6">
            {history.map((item) => (
              <li key={item.id} className="flex items-center gap-4 border-b border-gray-200 py-4 last:border-b-0">
                <Initials name={item.applicant} />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-gray-900">{item.applicant}</p>
                  <p className="mt-0.5 break-words text-sm text-gray-600">By {item.decidedBy} on {fmt(item.at)}{item.reason ? ` · “${item.reason}”` : ""}</p>
                </div>
                <Pill color={item.decision === "approved" ? "green" : "grey"}>{item.decision === "approved" ? "Approved" : "Rejected"}</Pill>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </Page>
  );
}
