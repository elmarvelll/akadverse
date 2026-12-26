// src/features/e-learning/hod/approvals/course-registration/views/PageView.tsx
//
// HOD — Course Registration approvals (AGENTS.md §23): the last step,
// after Level Adviser approval (PENDING_HOD -> APPROVED/REJECTED).

import { requireElearningRole, requireHodProfile } from "@/services/e-learning/shared/auth";
import { getCurrentAcademicContext } from "@/services/e-learning/shared/academic-calendar";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import Link from "next/link";
import { getPendingRegistrationApprovals, levelsWithoutAdviser } from "@/services/e-learning/course-registration/hod-approvals.service";
import { approveRegistrationAction, rejectRegistrationAction } from "@/features/e-learning/hod/approvals/actions";
import SubmitButton from "@/features/e-learning/shared/components/SubmitButton";

export default async function HodCourseRegistrationApprovalsPage() {
  const session = await requireElearningRole(["hod"]);
  const hod = await requireHodProfile(session);
  const scope = await requireAcademicContext();
  const academicContext = await getCurrentAcademicContext(scope);

  const [pending, unadvised] = await Promise.all([getPendingRegistrationApprovals(scope, hod, academicContext), levelsWithoutAdviser(scope, hod, academicContext)]);
  const appointHref = (programmeId: string, level: number) => `/hod/e-learning/assignments/level-advisers?${new URLSearchParams({ session: academicContext?.session?.id ?? "", programme: programmeId, level: String(level) })}`;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Course Registration Approvals</h1>

      {unadvised.length > 0 && (
        <section role="status" className="rounded-2xl border border-amber-300 bg-amber-50 p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-amber-950">Levels without a level adviser</h2>
          <p className="mt-1 text-sm text-amber-950">Registrations from these levels come straight to you. Appoint an adviser to share the review.</p>
          <ul className="mt-3 space-y-2">
            {unadvised.map((u) => (
              <li key={`${u.programmeId}|${u.level}`} className="flex flex-wrap items-center justify-between gap-2 text-sm text-amber-950">
                <span><strong>{u.programme} · {u.level} Level</strong> — {u.waiting} waiting, {u.students} student{u.students === 1 ? "" : "s"}</span>
                <Link href={appointHref(u.programmeId, u.level)} className="rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-gray-900 border border-amber-300 hover:bg-amber-100">Appoint an adviser</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {pending.length === 0 ? (
        <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center text-sm text-gray-500">
          Nothing waiting on your approval right now.
        </div>
      ) : (
        <div className="space-y-4">
          {pending.map((registration) => (
            <div key={registration.id} className="rounded-2xl border border-gray-100 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-4 mb-3">
                <div>
                  <p className="text-sm font-semibold text-gray-900">{registration.studentName}</p>
                  <p className="text-xs text-gray-500">{registration.matricNumber ?? "—"}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {registration.noLevelAdviser && <span className="text-xs font-medium text-gray-800 bg-gray-100 rounded-full px-2.5 py-1">No level adviser</span>}
                  <span className="text-xs font-medium text-amber-700 bg-amber-50 rounded-full px-2.5 py-1">Pending HOD Approval</span>
                </div>
              </div>
              {registration.adviserDecidedByName && <p className="text-xs text-gray-600 mb-2">Approved by level adviser {registration.adviserDecidedByName}</p>}

              <ul className="text-sm text-gray-700 mb-4 space-y-0.5">
                {registration.items.map((item) => (
                  <li key={item.id}>
                    {item.course.code} — {item.course.title} ({item.course.creditUnits} CU)
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center gap-2">
                <form action={approveRegistrationAction}>
                  <input type="hidden" name="registrationId" value={registration.id} />
                  <SubmitButton className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition">
                    Approve
                  </SubmitButton>
                </form>
                <form action={rejectRegistrationAction} className="flex items-center gap-2">
                  <input type="hidden" name="registrationId" value={registration.id} />
                  <input name="note" aria-label="Reason for rejecting (optional)" placeholder="Reason (optional), e.g. missing a core course" className="border border-gray-200 rounded-lg px-2.5 py-2 text-sm" />
                  <SubmitButton className="px-4 py-2 rounded-lg border border-red-200 text-red-600 text-sm font-medium hover:bg-red-50 transition">
                    Reject
                  </SubmitButton>
                </form>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
