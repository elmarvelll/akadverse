"use client";
// Department merges for the institution admin (roles plan, phase 7): start one, see where it is, cancel it while it
// waits. DAPU completes it by choosing the merged department's HOD.
import { useCallback, useEffect, useState } from "react";
import api from "@/lib/http/axios";
import { Dropdown } from "@/components/dropdown";
import type { AdminOverview } from "@/services/institutions/school-admin/overview.service";
import { Notice, Section, messageOf, primaryButton, secondaryButton } from "./ui";

interface Merge { id: string; status: "WAITING_FOR_HOD" | "COMPLETED" | "CANCELLED"; from: string; into: string; createdAt: string; decidedAt: string | null; hodName: string | null }

const fmt = (value: string) => new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(new Date(value));
const statusLabel: Record<Merge["status"], string> = { WAITING_FOR_HOD: "Waiting for DAPU to choose the HOD", COMPLETED: "Completed", CANCELLED: "Cancelled" };

export default function MergeSection({ overview, onSaved }: { overview: AdminOverview; onSaved: () => Promise<void> }) {
  const departments = overview.structure.departments.map((d) => ({ value: d.id, label: `${d.name} (${d.code})` }));
  const [merges, setMerges] = useState<Merge[]>([]);
  const [fromId, setFromId] = useState("");
  const [intoId, setIntoId] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    try { setMerges((await api.get<{ merges: Merge[] }>("/institution-admin/merges")).data.merges); } catch (err) { setError(messageOf(err)); }
  }, []);
  useEffect(() => {
    api.get<{ merges: Merge[] }>("/institution-admin/merges").then(({ data }) => setMerges(data.merges)).catch((err) => setError(messageOf(err)));
  }, []);

  async function start(event: React.FormEvent) {
    event.preventDefault();
    if (!fromId || !intoId) { setError("Choose the department that will close and the one it joins."); return; }
    if (fromId === intoId) { setError("Choose two different departments."); return; }
    setBusy("start"); setError(""); setNotice("");
    try {
      await api.post("/institution-admin/merges", { action: "start", fromDepartmentId: fromId, intoDepartmentId: intoId });
      setNotice("Merge started. DAPU has been told to choose the merged department's HOD; nothing moves until they do.");
      setFromId(""); setIntoId("");
      await Promise.all([load(), onSaved()]);
    } catch (err) { setError(messageOf(err)); } finally { setBusy(""); }
  }

  async function cancel(merge: Merge) {
    setBusy(merge.id); setError(""); setNotice("");
    try {
      await api.post("/institution-admin/merges", { action: "cancel", mergeId: merge.id });
      setNotice(`The merge of ${merge.from} into ${merge.into} was cancelled.`);
      await load();
    } catch (err) { setError(messageOf(err)); } finally { setBusy(""); }
  }

  return (
    <Section id="merges" title="Merge departments" description="When two departments become one. Choose the department that closes and the one it joins. Its programmes, students, lecturers and courses move across once DAPU chooses the merged department's HOD. Old results keep the old department's name.">
      {departments.length < 2 ? (
        <p className="text-sm text-gray-600">You need at least two departments to merge.</p>
      ) : (
        <form onSubmit={start} className="space-y-3" noValidate>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <span id="merge-from-label" className="block text-sm font-medium text-gray-800">Department that closes</span>
              <Dropdown id="merge-from" labelId="merge-from-label" className="mt-1" options={departments} value={fromId} onChange={setFromId} placeholder="For example Electrical Engineering" />
            </div>
            <div>
              <span id="merge-into-label" className="block text-sm font-medium text-gray-800">Department it joins</span>
              <Dropdown id="merge-into" labelId="merge-into-label" className="mt-1" options={departments.filter((d) => d.value !== fromId)} value={intoId} onChange={setIntoId} placeholder="For example Electrical and Information Engineering" />
            </div>
          </div>
          <p className="text-xs text-gray-500">If both have a programme with the same name, rename one first.</p>
          <Notice kind="error">{error}</Notice>
          <Notice kind="success">{notice}</Notice>
          <button type="submit" className={primaryButton} disabled={busy === "start"}>{busy === "start" ? "Starting…" : "Start merge"}</button>
        </form>
      )}

      {merges.length > 0 && (
        <ul className="mt-5 divide-y divide-gray-100 rounded-xl border border-gray-200">
          {merges.map((merge) => (
            <li key={merge.id} className="flex flex-wrap items-center justify-between gap-3 p-3 text-sm">
              <div>
                <p className="font-medium text-gray-900">{merge.from} → {merge.into}</p>
                <p className="text-xs text-gray-500">Started {fmt(merge.createdAt)} · {statusLabel[merge.status]}{merge.hodName ? ` · HOD: ${merge.hodName}` : ""}</p>
              </div>
              {merge.status === "WAITING_FOR_HOD" && (
                <button type="button" className={secondaryButton} disabled={busy === merge.id} onClick={() => void cancel(merge)}>{busy === merge.id ? "Cancelling…" : "Cancel merge"}</button>
              )}
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
