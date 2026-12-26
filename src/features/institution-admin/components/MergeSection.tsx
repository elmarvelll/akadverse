"use client";
// Department merges for the institution admin (roles plan, phase 7): start one, see where it is, cancel it while it
// waits. DAPU completes it by choosing the merged department's HOD.
import { useCallback, useEffect, useState } from "react";
import { GitMerge } from "lucide-react";
import api from "@/lib/http/axios";
import { toast } from "@/components/toast";
import { Dropdown } from "@/components/dropdown";
import type { AdminOverview } from "@/services/institutions/school-admin/overview.service";
import { Busy, Card, IconTile, Row, loadFailed, messageOf, primaryButton, secondaryButton } from "./ui";

interface Merge { id: string; status: "WAITING_FOR_HOD" | "COMPLETED" | "CANCELLED"; from: string; into: string; createdAt: string; decidedAt: string | null; hodName: string | null }

const fmt = (value: string) => new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(new Date(value));
const statusLabel: Record<Merge["status"], string> = { WAITING_FOR_HOD: "Waiting for DAPU to choose the HOD", COMPLETED: "Completed", CANCELLED: "Cancelled" };

export default function MergeSection({ overview, onSaved }: { overview: AdminOverview; onSaved: () => Promise<void> }) {
  const departments = overview.structure.departments.map((d) => ({ value: d.id, label: `${d.name} (${d.code})` }));
  const [merges, setMerges] = useState<Merge[]>([]);
  const [fromId, setFromId] = useState("");
  const [intoId, setIntoId] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    try { setMerges((await api.get<{ merges: Merge[] }>("/institution-admin/merges")).data.merges); } catch (err) { loadFailed("your merges", err); }
  }, []);
  useEffect(() => {
    api.get<{ merges: Merge[] }>("/institution-admin/merges").then(({ data }) => setMerges(data.merges)).catch((err) => loadFailed("your merges", err));
  }, []);

  async function start(event: React.FormEvent) {
    event.preventDefault();
    if (!fromId || !intoId) { toast.error("Choose both departments", { id: "merge", description: "Pick the one that closes and the one it joins." }); return; }
    if (fromId === intoId) { toast.error("Choose two different departments", { id: "merge" }); return; }
    setBusy("start");
    try {
      await api.post("/institution-admin/merges", { action: "start", fromDepartmentId: fromId, intoDepartmentId: intoId });
      toast.success("Merge started", { id: "merge", description: "DAPU has been told to choose the merged department's HOD. Nothing moves until they do." });
      setFromId(""); setIntoId("");
      await Promise.all([load(), onSaved()]);
    } catch (err) { toast.error("Merge not started", { id: "merge", description: messageOf(err) }); } finally { setBusy(""); }
  }

  async function cancel(merge: Merge) {
    setBusy(merge.id);
    try {
      await api.post("/institution-admin/merges", { action: "cancel", mergeId: merge.id });
      toast.success("Merge cancelled", { id: "merge", description: `${merge.from} and ${merge.into} stay separate.` });
      await load();
    } catch (err) { toast.error("Merge not cancelled", { id: "merge", description: messageOf(err) }); } finally { setBusy(""); }
  }

  return (
    <Card id="merges" title="Merge departments" description="When two departments become one. The closing department's programmes, students, lecturers and courses move across once DAPU chooses the merged department's HOD. Old results keep the old department's name.">
      {departments.length < 2 ? (
        <p className="py-5 text-sm text-gray-600">You need at least two departments to merge.</p>
      ) : (
        <form onSubmit={start} className="space-y-4 py-5" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <span id="merge-from-label" className="block text-sm font-medium text-gray-800">Department that closes</span>
              <Dropdown id="merge-from" labelId="merge-from-label" className="mt-1.5" options={departments} value={fromId} onChange={setFromId} placeholder="Choose a department" />
            </div>
            <div>
              <span id="merge-into-label" className="block text-sm font-medium text-gray-800">Department it joins</span>
              <Dropdown id="merge-into" labelId="merge-into-label" className="mt-1.5" options={departments.filter((d) => d.value !== fromId)} value={intoId} onChange={setIntoId} placeholder="Choose a department" />
            </div>
          </div>
          <p className="text-xs text-gray-500">If both have a programme with the same name, rename one first.</p>
          <button type="submit" className={primaryButton} disabled={busy === "start"}>{busy === "start" ? <Busy>Starting…</Busy> : "Start merge"}</button>
        </form>
      )}

      {merges.length > 0 && (
        <ul className="border-t border-gray-200">
          {merges.map((merge) => (
            <Row key={merge.id} tile={<IconTile icon={GitMerge} />} title={`${merge.from} → ${merge.into}`} about={`Started ${fmt(merge.createdAt)} · ${statusLabel[merge.status]}${merge.hodName ? ` · HOD: ${merge.hodName}` : ""}`}>
              {merge.status === "WAITING_FOR_HOD" && (
                <button type="button" className={secondaryButton} disabled={busy === merge.id} onClick={() => void cancel(merge)}>{busy === merge.id ? <Busy>Cancelling…</Busy> : "Cancel merge"}</button>
              )}
            </Row>
          ))}
        </ul>
      )}
    </Card>
  );
}
