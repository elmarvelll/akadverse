"use client";
// Asks before a student or lecturer is taken off the list.
import { useState } from "react";
import api from "@/lib/http/axios";
import { toast } from "@/components/toast";
import type { DirectoryPerson } from "@/services/institutions/school-admin/directory.service";
import Dialog from "./Dialog";
import { Busy, Problem, dangerButton, messageOf, secondaryButton } from "./ui";

const KINDS = {
  students: { path: "students", one: "student", list: "student list", kept: "Their past registrations, results and orders are kept." },
  staff: { path: "staff-list", one: "lecturer", list: "staff list", kept: "Their materials and the results they entered are kept. Courses they teach will need another lecturer." },
};
/** `id` is the row's on the uploaded list. */
interface Props { kind: keyof typeof KINDS; person: Pick<DirectoryPerson, "id" | "name" | "joinedAt">; onClose: () => void; onDone: () => void }

export default function DeletePerson({ kind, person, onClose, onDone }: Props) {
  const { path, one, list, kept } = KINDS[kind];
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  async function remove() {
    setBusy(true); setProblem("");
    try {
      await api.delete(`/institution-admin/${path}/${person.id}`);
      toast.success(`${one === "student" ? "Student" : "Lecturer"} deleted`, { id: "person", description: `${person.name} is no longer on your list.` });
      onDone();
    } catch (err) { setProblem(messageOf(err)); setBusy(false); }
  }
  return (
    <Dialog title={`Delete ${person.name}?`} busy={busy} onClose={onClose}>
      <p className="mt-3 text-sm leading-6 text-gray-600">
        {person.joinedAt
          ? `They'll be taken off your ${list}, signed out, and won't be able to sign in again. ${kept} If you upload them again later, their account opens again.`
          : `They'll be taken off your ${list} and won't be able to sign up. You can add them again by uploading them.`}
      </p>
      <Problem>{problem}</Problem>
      <div className="mt-6 flex flex-wrap justify-end gap-2.5">
        <button type="button" autoFocus className={secondaryButton} disabled={busy} onClick={onClose}>Cancel</button>
        <button type="button" className={dangerButton} disabled={busy} onClick={() => void remove()}>{busy ? <Busy>Deleting…</Busy> : `Delete ${one}`}</button>
      </div>
    </Dialog>
  );
}
