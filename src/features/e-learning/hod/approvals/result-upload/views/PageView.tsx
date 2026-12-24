// src/features/e-learning/hod/approvals/result-upload/views/PageView.tsx
//
// HOD — Result Upload approvals (AGENTS.md §23): each department course
// with SUBMITTED results, approved as a whole sheet (see
// src/services/e-learning/grading/hod-approvals.service.ts's header comment on why this
// collapses the DRAFT/SUBMITTED/.../PUBLISHED workflow into one HOD gate).

import { requireElearningRole, requireHodProfile } from "@/services/e-learning/shared/auth";
import { getCurrentAcademicContext } from "@/services/e-learning/shared/academic-calendar";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { getPendingResultApprovals } from "@/services/e-learning/grading/hod-approvals.service";
import { approveResultUploadAction, sendBackResultUploadAction } from "@/features/e-learning/hod/approvals/actions";
import SubmitButton from "@/features/e-learning/shared/components/SubmitButton";

export default async function HodResultUploadApprovalsPage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const q = await searchParams;
  const session = await requireElearningRole(["hod"]);
  const hod = await requireHodProfile(session);
  const academicContext = await getCurrentAcademicContext(await requireAcademicContext());

  const pending = await getPendingResultApprovals(await requireAcademicContext(), hod, academicContext);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Result Upload Approvals</h1>
        <p className="text-sm text-gray-700 mt-1">Approve a course&apos;s results to publish them to students, or send them back to the lecturer with a note saying what to fix. You can approve courses you teach.</p>
      </div>
      {q.ok && <div role="status" className="rounded-xl border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-900">{q.ok}</div>}
      {q.error && <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">{q.error}</div>}

      {pending.length === 0 ? (
        <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center text-sm text-gray-500">
          No submitted results waiting on your approval right now.
        </div>
      ) : (
        <div className="rounded-2xl border border-gray-100 bg-white overflow-hidden divide-y divide-gray-100">
          {pending.map(({ course, count }) => (
            <div key={course.id} className="px-5 py-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {course.code} — {course.title}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">{count} student result{count === 1 ? "" : "s"} submitted</p>
                </div>
                <form action={approveResultUploadAction}>
                  <input type="hidden" name="courseId" value={course.id} />
                  <SubmitButton className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition">
                    Approve & Publish
                  </SubmitButton>
                </form>
              </div>
              <details>
                <summary className="cursor-pointer text-sm font-semibold text-gray-800">Send back to the lecturer</summary>
                <form action={sendBackResultUploadAction} className="mt-2 space-y-2">
                  <input type="hidden" name="courseId" value={course.id} />
                  <label className="block text-xs font-semibold text-gray-800" htmlFor={`note-${course.id}`}>What should the lecturer fix?</label>
                  <textarea id={`note-${course.id}`} name="note" required minLength={5} maxLength={1000} rows={3} placeholder="For example: Exam scores for two students are missing." aria-describedby={`hint-${course.id}`} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
                  <p id={`hint-${course.id}`} className="text-xs text-gray-600">The lecturer sees this note on their results page and can correct and submit again.</p>
                  <SubmitButton className="px-4 py-2 rounded-lg border border-red-300 text-red-800 text-sm font-semibold hover:bg-red-50">Send back</SubmitButton>
                </form>
              </details>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
