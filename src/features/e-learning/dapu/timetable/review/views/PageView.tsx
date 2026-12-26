// src/features/e-learning/dapu/timetable/review/views/PageView.tsx
//
// DAPU — Review timetable (AGENTS.md §28): create new entries and see
// what's still unapproved. Nothing else in this system currently creates
// TimetableEntry rows (the seed script aside) — DAPU is the practical
// owner of entering the raw schedule before approving it.

import { requireElearningRole, requireDapuProfile } from "@/services/e-learning/shared/auth";
import { getCurrentAcademicContext } from "@/services/e-learning/shared/academic-calendar";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { listPendingTimetableEntries } from "@/services/e-learning/academic-structure/timetable.service";
import { listCourses } from "@/services/e-learning/courses/course-structure.service";
import { createTimetableEntryAction } from "@/features/e-learning/dapu/timetable/actions";
import SubmitButton from "@/features/e-learning/shared/components/SubmitButton";
import { Dropdown } from "@/components/dropdown";

const DAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];

export default async function TimetableReviewPage() {
  await requireElearningRole(["dapu"]).then(requireDapuProfile);
  const academicContext = await getCurrentAcademicContext(await requireAcademicContext());

  if (!academicContext?.session || !academicContext.semester) {
    return <p className="text-sm text-gray-500">No current academic session/semester is set yet.</p>;
  }

  const [pending, courses] = await Promise.all([
    listPendingTimetableEntries(await requireAcademicContext(), academicContext.session.id, academicContext.semester.id),
    listCourses(await requireAcademicContext()),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Review Timetable</h1>

      <form action={createTimetableEntryAction} className="rounded-2xl border border-gray-100 bg-white p-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Dropdown name="courseId" required placeholder="Course…" aria-label="Course" options={courses.map((c) => ({ value: c.id, label: `${c.code} — ${c.title}` }))} className="sm:col-span-2" />
        <Dropdown name="dayOfWeek" aria-label="Day" options={DAYS.map((d) => ({ value: d, label: d[0] + d.slice(1).toLowerCase() }))} />
        <input name="startTime" type="time" required className="border border-gray-200 rounded-lg px-3 py-2 text-sm" />
        <input name="endTime" type="time" required className="border border-gray-200 rounded-lg px-3 py-2 text-sm" />
        <input name="venue" placeholder="Venue" required className="border border-gray-200 rounded-lg px-3 py-2 text-sm" />
        <SubmitButton className="sm:col-span-3 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition">
          Add Entry
        </SubmitButton>
      </form>

      <div>
        <h2 className="text-sm font-semibold text-gray-900 mb-3">Awaiting Approval ({pending.length})</h2>
        {pending.length === 0 ? (
          <p className="text-sm text-gray-400">Nothing pending.</p>
        ) : (
          <ul className="rounded-2xl border border-gray-100 bg-white divide-y divide-gray-100">
            {pending.map((entry) => (
              <li key={entry.id} className="px-5 py-3 text-sm text-gray-700">
                {entry.dayOfWeek} {entry.startTime}–{entry.endTime} · {entry.course.code} · {entry.venue}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
