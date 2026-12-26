"use client";

// Six dependent selectors (College -> Department -> Programme, Level, Session ->
// Semester). Options come from the database via props; the chosen ids go in the
// URL and the server re-validates the whole chain before showing anything.

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Dropdown } from "@/components/dropdown";

type Tree = { id: string; code: string; name: string; departments: { id: string; name: string; programmes: { id: string; code: string; name: string; durationYears: number }[] }[] }[];
type Sessions = { id: string; name: string; semesters: { id: string; name: string; sequence: number }[] }[];
type Ctx = { collegeId: string; departmentId: string; programmeId: string; level: string; sessionId: string; semesterId: string };

// A programme's levels come from how many years it takes (DAPU sets that on Programme Length).
const levelsFor = (years: number) => Array.from({ length: Math.min(7, Math.max(1, years)) }, (_, i) => (i + 1) * 100);

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block text-xs font-semibold text-gray-700 space-y-1">
      {label}
      {children}
      {hint && <span className="block font-normal text-gray-500">{hint}</span>}
    </label>
  );
}

export default function StructurePicker({ tree, sessions, initial }: { tree: Tree; sessions: Sessions; initial: Ctx }) {
  const router = useRouter();
  const [c, setC] = useState<Ctx>(initial);
  const college = tree.find((x) => x.id === c.collegeId);
  const department = college?.departments.find((x) => x.id === c.departmentId);
  const session = sessions.find((x) => x.id === c.sessionId);
  const programme = department?.programmes.find((x) => x.id === c.programmeId);
  const levels = programme ? levelsFor(programme.durationYears) : [];

  const go = (next: Ctx) => {
    setC(next);
    const done = next.collegeId && next.departmentId && next.programmeId && next.level && next.sessionId && next.semesterId;
    router.push(
      done
        ? `/dapu/e-learning/course-structure?college=${next.collegeId}&department=${next.departmentId}&programme=${next.programmeId}&level=${next.level}&session=${next.sessionId}&semester=${next.semesterId}`
        : "/dapu/e-learning/course-structure"
    );
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
      <Field label="College">
        <Dropdown value={c.collegeId} placeholder="Select a college…" onChange={(value) => go({ ...c, collegeId: value, departmentId: "", programmeId: "" })} options={tree.map((x) => ({ value: x.id, label: `${x.name} (${x.code})` }))} className="mt-1" />
      </Field>
      <Field label="Department" hint={college && college.departments.length === 0 ? "No departments available yet." : undefined}>
        <Dropdown value={c.departmentId} disabled={!college} placeholder={college ? "Select a department…" : "Choose a college first"} onChange={(value) => go({ ...c, departmentId: value, programmeId: "" })} options={(college?.departments ?? []).map((x) => ({ value: x.id, label: x.name }))} className="mt-1" />
      </Field>
      <Field label="Programme" hint={department && department.programmes.length === 0 ? "No programmes available yet." : undefined}>
        <Dropdown value={c.programmeId} disabled={!department} placeholder={department ? "Select a programme…" : "Choose a department first"} onChange={(value) => go({ ...c, programmeId: value, level: "" })} options={(department?.programmes ?? []).map((x) => ({ value: x.id, label: `${x.name} (${x.code})` }))} className="mt-1" />
      </Field>
      <Field label="Level" hint={programme ? `${programme.name} runs for ${levels.length} year${levels.length === 1 ? "" : "s"}.` : undefined}>
        <Dropdown value={c.level} disabled={!programme} placeholder={programme ? "Select a level…" : "Choose a programme first"} onChange={(value) => go({ ...c, level: value })} options={levels.map((l) => ({ value: String(l), label: `${l} Level` }))} className="mt-1" />
      </Field>
      <Field label="Academic Session" hint={sessions.length === 0 ? "No sessions yet — add one on the dashboard." : undefined}>
        <Dropdown value={c.sessionId} placeholder="Select a session…" onChange={(value) => go({ ...c, sessionId: value, semesterId: "" })} options={sessions.map((x) => ({ value: x.id, label: x.name }))} className="mt-1" />
      </Field>
      <Field label="Semester" hint={session && session.semesters.length === 0 ? "This session has no semesters yet." : undefined}>
        <Dropdown value={c.semesterId} disabled={!session} placeholder={session ? "Select a semester…" : "Choose a session first"} onChange={(value) => go({ ...c, semesterId: value })} options={[...(session?.semesters ?? [])].sort((a, b) => a.sequence - b.sequence).map((x) => ({ value: x.id, label: x.name }))} className="mt-1" />
      </Field>
    </div>
  );
}
