"use client";
// Asks before a lecturer is made DAPU, or stops being DAPU.
import { useState } from "react";
import api from "@/lib/http/axios";
import { toast } from "@/components/toast";
import type { DirectoryPerson } from "@/services/institutions/school-admin/directory.service";
import Dialog from "./Dialog";
import { Busy, Problem, dangerButton, messageOf, primaryButton, secondaryButton } from "./ui";

interface Props { person: Pick<DirectoryPerson, "userId" | "name" | "role">; onClose: () => void; onDone: () => void }

export default function DapuDialog({ person, onClose, onDone }: Props) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const removing = person.role === "DAPU";
  async function save() {
    setBusy(true); setProblem("");
    try {
      const path = `/institution-admin/dapu/${person.userId}`;
      await (removing ? api.delete(path) : api.put(path));
      toast.success(removing ? "DAPU removed" : "DAPU added", { id: "dapu", description: removing ? `${person.name} is a lecturer again.` : `${person.name} is now DAPU.` });
      onDone();
    } catch (err) { setProblem(messageOf(err)); setBusy(false); }
  }
  const points = removing
    ? ["They go back to being a lecturer, with their own lecturer pages.", "Everything they set up as DAPU is kept.", "If they're your only DAPU, choose another so sessions, courses and HODs can still be managed."]
    : ["They manage academic sessions, courses, timetables and HODs for the whole university.", "They stay a lecturer, but use the DAPU area instead of their lecturer pages while they're DAPU.", "You can remove them as DAPU at any time."];
  return (
    <Dialog title={removing ? `Remove ${person.name} as DAPU?` : `Make ${person.name} DAPU?`} busy={busy} onClose={onClose}>
      <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-6 text-gray-600">{points.map((point) => <li key={point}>{point}</li>)}</ul>
      <Problem>{problem}</Problem>
      <div className="mt-6 flex flex-wrap justify-end gap-2.5">
        <button type="button" autoFocus className={secondaryButton} disabled={busy} onClick={onClose}>Cancel</button>
        <button type="button" className={removing ? dangerButton : primaryButton} disabled={busy} onClick={() => void save()}>{busy ? <Busy>Saving…</Busy> : removing ? "Remove DAPU" : "Make DAPU"}</button>
      </div>
    </Dialog>
  );
}
