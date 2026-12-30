// src/features/e-learning/student/course-control/registration-status/views/PageView.tsx
//
// Registration Status + Registration History. Shows the current semester's registration and where
// it is in Student -> Level Advisor -> HOD -> Approved, plus every registration the student has
// ever made. Approved registrations are history: they stay here after registration closes, after
// the session changes and after the student moves up a level. Viewing never creates a record.

import Link from "next/link";
import { requireElearningRole, requireStudentProfile } from "@/services/e-learning/shared/auth";
import { getCurrentAcademicContext } from "@/services/e-learning/shared/academic-calendar";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { findRegistration, getRegistrationHistory } from "@/services/e-learning/course-registration/student-registration.service";
import CourseMeta from "@/features/e-learning/shared/components/CourseMeta";

const STATUS_LABELS: Record<string, string> = {
  PENDING_LEVEL_ADVISOR: "Pending Level Advisor approval",
  PENDING_HOD: "Pending HOD approval",
  APPROVED: "Approved — registered",
  REJECTED: "Rejected",
};
const STATUS_COLORS: Record<string, string> = {
  PENDING_LEVEL_ADVISOR: "bg-amber-100 text-amber-900",
  PENDING_HOD: "bg-amber-100 text-amber-900",
  APPROVED: "bg-badge-green text-badge-green-ink",
  REJECTED: "bg-red-100 text-red-900",
};
const STEPS = [
  { label: "Registered", reached: ["PENDING_LEVEL_ADVISOR", "PENDING_HOD", "APPROVED"] },
  { label: "Level Advisor", reached: ["PENDING_HOD", "APPROVED"] },
  { label: "HOD", reached: ["APPROVED"] },
];

export default async function RegistrationStatusPage() {
  const session = await requireElearningRole(["student"]);
  const profile = await requireStudentProfile(session);
  const academicContext = await getCurrentAcademicContext(await requireAcademicContext());

  const [registration, history] = await Promise.all([findRegistration(await requireAcademicContext(), session.user.id, academicContext), getRegistrationHistory(await requireAcademicContext(), session.user.id)]);
  if (!academicContext?.session || !academicContext.semester) return <div className="space-y-5"><h1 className="text-2xl font-bold">Registration Status</h1><p className="text-sm">No active semester. Previous registrations remain available below.</p><section className="rounded-2xl border bg-white p-6"><h2 className="mb-4 font-semibold">Registration History</h2>{history.map(h=><div key={h.id} className="mb-4 rounded-xl border p-4 text-sm"><p className="font-semibold">{h.academicSession.name} · {h.semester.name} · {STATUS_LABELS[h.status]??h.status}</p><p>{h.items.map(i=>i.course.code).join(', ')}</p>{h.adviserNote&&<p>{h.adviserNote}</p>}{h.decisionNote&&<p>{h.decisionNote}</p>}{h.attempts.map(a=><details key={a.id} className="mt-2"><summary>Previous rejected submission</summary><p>{a.courses.join(', ')}</p><p>{a.adviserName??''} · {a.adviserNote??''}</p><p>{a.hodName??''} · {a.decisionNote??''}</p></details>)}</div>)}{!history.length&&<p className="text-sm">No previous registrations.</p>}</section></div>;
  const past = history.filter((h) => h.id !== registration?.id || h.attempts.length>0);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Registration Status</h1>

      <div className="rounded-2xl border border-gray-200 bg-white p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-700 mb-2">{academicContext.session.name} · {academicContext.semester.name}</p>
        {!registration ? (
          <>
            <p className="text-sm text-gray-900">You haven&apos;t registered any courses for this semester yet.</p>
            <Link href="/student/e-learning/course-control/registration" className="mt-2 inline-block text-sm font-semibold text-blue-800 underline">Go to Course Registration →</Link>
          </>
        ) : (
          <>
            <span className={`inline-block text-sm font-bold px-3 py-1.5 rounded-full ${STATUS_COLORS[registration.status] ?? "bg-gray-200 text-gray-900"}`}>{STATUS_LABELS[registration.status] ?? registration.status}</span>
            {registration.status !== "REJECTED" && (
              <ol className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
                {STEPS.map((s) => (
                  <li key={s.label} className={`rounded-md border px-2.5 py-1 ${s.reached.includes(registration.status) ? "border-green-400 bg-green-100 text-green-900" : "border-gray-400 bg-gray-100 text-gray-900"}`}>
                    {s.reached.includes(registration.status) ? "✓ " : ""}{s.label}
                  </li>
                ))}
              </ol>
            )}
            <div className="mt-5 space-y-1 text-sm text-gray-900">
              <p>{registration.items.length} course{registration.items.length === 1 ? "" : "s"} on this registration.</p>
              {registration.submittedAt && <p>Registered {registration.submittedAt.toLocaleDateString()}.</p>}
              {registration.decidedAt && <p>Decided {registration.decidedAt.toLocaleDateString()}.</p>}
              {registration.decisionNote && <p className="italic">&ldquo;{registration.decisionNote}&rdquo;</p>}
            </div>
            {registration.items.length > 0 && (
              <ul className="mt-4 divide-y divide-gray-100 border-t border-gray-100">
                {registration.items.map((i) => (
                  <li key={i.id} className="py-2 text-sm text-gray-900"><span className="font-semibold">{i.course.code}</span> — {i.course.title} <CourseMeta level={profile.level} units={i.course.creditUnits} /></li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>

      <section className="rounded-2xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-bold text-gray-900">Registration History</h2>
        {past.length === 0 ? (
          <p className="mt-2 text-sm text-gray-800">No earlier registrations.</p>
        ) : (
          <ul className="mt-3 space-y-4">
            {past.map((h) => (
              <li key={h.id} className="rounded-xl border border-gray-200 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold text-gray-900">{h.academicSession.name} · {h.semester.name}</p>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${STATUS_COLORS[h.status] ?? "bg-gray-200 text-gray-900"}`}>{STATUS_LABELS[h.status] ?? h.status}</span>
                </div>
                <p className="mt-1 text-sm text-gray-900">{h.items.length} course{h.items.length === 1 ? "" : "s"}: {h.items.map((i) => i.course.code).join(", ") || "—"}</p>
                {h.attempts.map(a=><details key={a.id} className="mt-3 text-sm"><summary className="cursor-pointer font-semibold">Previous rejected submission</summary><p>{a.courses.join(', ')}</p><p>{a.adviserName??''} · {a.adviserNote??''}</p><p>{a.hodName??''} · {a.decisionNote??''}</p></details>)}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
