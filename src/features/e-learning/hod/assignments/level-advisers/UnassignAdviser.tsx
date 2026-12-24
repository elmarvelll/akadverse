"use client";
import { unassignLevelAdvisorAction } from "@/features/e-learning/hod/assignments/level-advisers/actions";
import SubmitButton from "@/features/e-learning/shared/components/SubmitButton";
export default function UnassignAdviser({ assignmentId, facultyUserId, facultyName, sessionId, programmeFilter, levelFilter, lastAdviser = false }: { assignmentId: string; facultyUserId: string; facultyName: string; sessionId: string; programmeFilter: string; levelFilter: string; lastAdviser?: boolean }) {
 return <form action={unassignLevelAdvisorAction} onSubmit={event => { if (!window.confirm(`Remove ${facultyName} as level adviser? Their lecturer account and course assignments stay the same.${lastAdviser ? " This level will have no adviser, so registrations waiting for one will come to you." : ""}`)) event.preventDefault(); }} >
  <input type="hidden" name="assignmentId" value={assignmentId}/><input type="hidden" name="expectedFacultyUserId" value={facultyUserId}/><input type="hidden" name="session" value={sessionId}/><input type="hidden" name="fProgramme" value={programmeFilter}/><input type="hidden" name="fLevel" value={levelFilter}/>
  <SubmitButton className="rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-800 hover:bg-red-50">Remove</SubmitButton>
 </form>;
}
