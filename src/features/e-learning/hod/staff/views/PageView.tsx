// HOD — Lecturer sign-ups (roles plan, phase 5). Lecturers who signed up for this department wait here until the
// HOD approves or rejects them. The list and every decision are checked on the server against the HOD's department.
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { listPendingStaff, staffReviewHistory } from "@/services/institutions/staff-approval/staff-approval.service";
import { decideLecturerAction } from "@/features/e-learning/hod/staff/actions";
import SubmitButton from "@/features/e-learning/shared/components/SubmitButton";

const fmt = (d: Date) => new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(d);

export default async function HodStaffPage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const ctx = await requireAcademicContext(["hod"]);
  const q = await searchParams;
  const reviewer = { kind: "hod" as const, userId: ctx.userId, institutionId: ctx.institutionId };
  const [{ department, pending }, history] = await Promise.all([listPendingStaff(reviewer), staffReviewHistory(reviewer, 20)]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Lecturer sign-ups</h1>
        <p className="mt-1 text-sm text-gray-800">Lecturers who signed up for {department?.name ?? "your department"}. Approve the ones who teach here; they can&apos;t use AkadVerse until you do.</p>
      </div>
      {q.ok && <div role="status" className="rounded-xl border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-900">{q.ok}</div>}
      {q.error && <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">{q.error}</div>}

      {pending.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-800">Nobody is waiting for approval.</div>
      ) : (
        <ul className="space-y-3">
          {pending.map((row) => (
            <li key={row.userId} className="rounded-2xl border border-gray-200 bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-gray-900">{row.user.firstName} {row.user.lastName}</p>
                  <p className="text-sm text-gray-700">{row.user.email} · signed up {fmt(row.createdAt)}</p>
                </div>
                <form action={decideLecturerAction}>
                  <input type="hidden" name="userId" value={row.userId} />
                  <input type="hidden" name="action" value="approve" />
                  <SubmitButton pendingLabel="Approving…" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Approve</SubmitButton>
                </form>
              </div>
              <details className="mt-3">
                <summary className="cursor-pointer text-sm text-gray-700">Reject…</summary>
                <form action={decideLecturerAction} className="mt-2 space-y-2">
                  <input type="hidden" name="userId" value={row.userId} />
                  <input type="hidden" name="action" value="reject" />
                  <label htmlFor={`reason-${row.userId}`} className="block text-sm font-medium text-gray-800">Reason they&apos;ll read</label>
                  <textarea id={`reason-${row.userId}`} name="reason" required minLength={5} maxLength={500} rows={2} placeholder="For example: not a member of staff in this department."
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
                  <SubmitButton pendingLabel="Rejecting…" className="rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">Reject</SubmitButton>
                </form>
              </details>
            </li>
          ))}
        </ul>
      )}

      {history.length > 0 && (
        <section className="rounded-2xl border border-gray-200 bg-white p-4">
          <h2 className="text-sm font-semibold text-gray-900">Recent decisions at your university</h2>
          <ul className="mt-2 divide-y divide-gray-100 text-sm">
            {history.map((item) => (
              <li key={item.id} className="py-2 text-gray-800">
                <strong>{item.applicant}</strong> {item.decision} by {item.decidedBy} on {fmt(item.at)}{item.reason ? ` — “${item.reason}”` : ""}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
