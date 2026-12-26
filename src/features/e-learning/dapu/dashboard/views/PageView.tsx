// src/features/e-learning/dapu/views/PageView.tsx
//
// DAPU dashboard (AGENTS.md §25): the academic calendar itself (AGENTS.md
// §31) lives here — creating sessions/semesters and marking one of each
// current, since DAPU is who's meant to set it and every other role's
// dashboard depends on it. Course structure/timeframe/timetable have their
// own sidebar sections.

import Link from "next/link";
import { requireElearningRole } from "@/services/e-learning/shared/auth";
import { getCurrentAcademicContext } from "@/services/e-learning/shared/academic-calendar";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { listSessions } from "@/services/e-learning/academic-structure/academic-calendar.service";
import { createSessionAction, setCurrentSessionAction, createSemesterAction, setCurrentSemesterAction, setSemesterDatesAction, setSessionDatesAction } from "@/features/e-learning/dapu/dashboard/actions";
import SubmitButton from "@/features/e-learning/shared/components/SubmitButton";
import { Dropdown } from "@/components/dropdown";
import { readWorkspace } from "@/services/e-learning/tenancy/school-admin";

const ymd = (d: Date | null | undefined) => (d ? d.toISOString().slice(0, 10) : "");
const shown = (d: Date) => new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" }).format(d);
const input = "border border-gray-300 rounded-lg px-3 py-2 text-sm";

function DatesForm({ action, idName, id, start, end, label }: { action: (fd: FormData) => Promise<void>; idName: string; id: string; start?: Date | null; end?: Date | null; label: string }) {
  return (
    <details className="w-full">
      <summary className="cursor-pointer text-xs font-semibold text-gray-800">{start && end ? "Change dates" : "Set dates"}</summary>
      <form action={action} className="mt-2 flex flex-wrap items-end gap-2">
        <input type="hidden" name={idName} value={id} />
        <label className="text-xs font-semibold text-gray-800">Starts<input type="date" name="startDate" required defaultValue={ymd(start)} aria-label={`${label} start date`} className={`${input} mt-1 block`} /></label>
        <label className="text-xs font-semibold text-gray-800">Ends<input type="date" name="endDate" required defaultValue={ymd(end)} aria-label={`${label} end date`} className={`${input} mt-1 block`} /></label>
        <SubmitButton className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700">Save dates</SubmitButton>
      </form>
    </details>
  );
}

export default async function DapuDashboardPage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const session = await requireElearningRole(["dapu"]);
  const q = await searchParams;
  const scope = await requireAcademicContext();
  const [academicContext, sessions, workspace] = await Promise.all([getCurrentAcademicContext(scope), listSessions(scope), readWorkspace(scope.institutionId)]);
  const currentSession = sessions.find((s) => s.isCurrent);
  const unusedNames = workspace.semesterNames.filter((name) => !currentSession?.semesters.some((semester) => semester.name === name));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome, {session.user.firstName}</h1>
        <p className="text-gray-500 text-sm mt-1">Academic-wide administration.</p>
        <Link href="/dapu/e-learning/ai-ingestion" className="text-sm text-blue-700 underline">Lecture note AI processing</Link>
      </div>
      {q.ok && <div role="status" className="rounded-xl border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-900">{q.ok}</div>}
      {q.error && <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">{q.error}</div>}

      <div className="rounded-2xl border border-gray-100 bg-white p-5">
        <p className="text-xs font-medium uppercase tracking-wide text-gray-400 mb-1.5">Current Academic Session</p>
        <p className="text-lg font-semibold text-gray-900">
          {academicContext?.session?.name ?? "None set"}
          {academicContext?.semester ? ` · ${academicContext.semester.name}` : ""}
        </p>
        {!academicContext && (
          <p className="text-sm text-amber-700 mt-2">
            No session is marked current yet — every other role&apos;s dashboard depends on this being set.
          </p>
        )}
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-5 space-y-4">
        <h2 className="text-sm font-semibold text-gray-900">Academic Sessions</h2>

        {sessions.length > 0 && (
          <ul className="divide-y divide-gray-100">
            {sessions.map((s) => (
              <li key={s.id} className="py-2.5 flex flex-wrap items-center justify-between gap-3 text-sm">
                <span className="text-gray-800">
                  {s.name} {s.isCurrent && <span className="text-xs text-green-700 font-medium ml-1">(current)</span>}
                  <span className="block text-xs text-gray-600">{s.startDate && s.endDate ? `${shown(s.startDate)} to ${shown(s.endDate)}` : "No dates yet"}</span>
                </span>
                {!s.isCurrent && (
                  <form action={setCurrentSessionAction}>
                    <input type="hidden" name="sessionId" value={s.id} />
                    <SubmitButton className="text-xs font-medium text-blue-600 hover:underline">
                      Make current
                    </SubmitButton>
                  </form>
                )}
                <DatesForm action={setSessionDatesAction} idName="sessionId" id={s.id} start={s.startDate} end={s.endDate} label={s.name} />
              </li>
            ))}
          </ul>
        )}

        <form action={createSessionAction} className="flex flex-wrap items-end gap-2 pt-2 border-t border-gray-100">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Name</label>
            <input name="name" placeholder="e.g. 2026/2027" required className="border border-gray-200 rounded-lg px-3 py-2 text-sm w-32" />
          </div>
          <SubmitButton className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition">
            Add Session
          </SubmitButton>
        </form>
      </div>

      {currentSession && (
        <div className="rounded-2xl border border-gray-100 bg-white p-5 space-y-4">
          <h2 className="text-sm font-semibold text-gray-900">Semesters — {currentSession.name}</h2>

          {currentSession.semesters.length > 0 && (
            <ul className="divide-y divide-gray-100">
              {currentSession.semesters.map((sem) => (
                <li key={sem.id} className="py-2.5 flex flex-wrap items-center justify-between gap-3 text-sm">
                  <span className="text-gray-800">
                    {sem.name}{" "}
                    {sem.isCurrent && <span className="text-xs text-green-700 font-medium ml-1">(current)</span>}
                    <span className="block text-xs text-gray-600">{shown(sem.startDate)} to {shown(sem.endDate)}</span>
                  </span>
                  {!sem.isCurrent && (
                    <form action={setCurrentSemesterAction}>
                      <input type="hidden" name="semesterId" value={sem.id} />
                      <SubmitButton className="text-xs font-medium text-blue-600 hover:underline">
                        Make current
                      </SubmitButton>
                    </form>
                  )}
                  <DatesForm action={setSemesterDatesAction} idName="semesterId" id={sem.id} start={sem.startDate} end={sem.endDate} label={`${sem.name} semester`} />
                </li>
              ))}
            </ul>
          )}

          {workspace.semesterNames.length > 0 && unusedNames.length === 0 ? (
            <p className="pt-2 border-t border-gray-100 text-sm text-gray-700">Every semester your school named ({workspace.semesterNames.join(", ")}) is set up for {currentSession.name}.</p>
          ) : (
            <form action={createSemesterAction} className="flex flex-wrap items-end gap-2 pt-2 border-t border-gray-100">
              <input type="hidden" name="academicSessionId" value={currentSession.id} />
              <label className="text-xs font-semibold text-gray-800">Semester
                {workspace.semesterNames.length > 0 ? (
                  <Dropdown name="name" required placeholder="Choose a semester" options={unusedNames.map((name) => ({ value: name, label: name }))} className="mt-1 w-48" />
                ) : (
                  <input type="text" name="name" required placeholder="e.g. First semester" className={`${input} mt-1 block`} />
                )}
              </label>
              <label className="text-xs font-semibold text-gray-800">Starts<input type="date" name="startDate" required className={`${input} mt-1 block`} /></label>
              <label className="text-xs font-semibold text-gray-800">Ends<input type="date" name="endDate" required className={`${input} mt-1 block`} /></label>
              <SubmitButton className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition">
                Add Semester
              </SubmitButton>
              <p className="w-full text-xs text-gray-600">{workspace.semesterNames.length > 0 ? "Names come from your institution admin's list, in that order." : "Your institution admin hasn't named the semesters yet, so type a name."} The dates must fall within the session&apos;s dates, if it has them.</p>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
