"use client";

import { useState } from "react";
import { Dropdown } from "@/components/dropdown";
import { COURSE_TYPE_OPTIONS, courseTypeInput } from "@/services/e-learning/courses/curriculum-course-types";
import { levelsFor } from "@/services/e-learning/shared/levels";

export type ProgrammeOption = { id: string; name: string; code: string; durationYears: number };
export default function AllocationContext({ programmes, semesters, initial }: { programmes: ProgrammeOption[]; semesters: string[]; initial?: { programmeId: string; level: number; semester: string; courseType: string } }) {
  const [programmeId, setProgramme] = useState(initial?.programmeId ?? "");
  const [level, setLevel] = useState(String(initial?.level ?? ""));
  const programme = programmes.find(p => p.id === programmeId);
  const levels = programme ? levelsFor(programme.durationYears) : [];
  return <div className="grid gap-3 sm:grid-cols-2">
    <label className="text-sm">Allocated programme<Dropdown name="programmeId" value={programmeId} onChange={id => { setProgramme(id); setLevel(""); }} required placeholder="Choose programme" search options={programmes.map(p => ({ value: p.id, label: `${p.name} (${p.code})` }))} /></label>
    <label className="text-sm">Academic level<Dropdown name="level" value={levels.includes(Number(level)) ? level : ""} onChange={setLevel} required disabled={!programme} placeholder="Choose level" options={levels.map(l => ({ value: String(l), label: `${l} Level` }))} /></label>
    <label className="text-sm">Semester<Dropdown name="semester" defaultValue={initial?.semester} required placeholder="Choose semester" options={semesters.map(name => ({ value: name, label: name }))} /></label>
    <label className="text-sm">Course type<Dropdown name="courseType" defaultValue={courseTypeInput(initial?.courseType ?? "COMPULSORY")} options={COURSE_TYPE_OPTIONS} /></label>
  </div>;
}
