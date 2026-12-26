// DAPU — Heads of Department (roles plan, phase 5). One HOD per department, chosen from its approved lecturers.
// A lecturer who is a level adviser this session is flagged: appointing them ends that role, so DAPU must confirm.
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { listDepartmentHods } from "@/services/e-learning/hod-appointments/hod-appointments.service";
import { appointHodAction, completeMergeAction, removeHodAction } from "@/features/e-learning/dapu/hods/actions";
import { listDepartmentMerges } from "@/services/e-learning/academic-structure/department-merge.service";
import SubmitButton from "@/features/e-learning/shared/components/SubmitButton";
import { Dropdown } from "@/components/dropdown";

const fmt = (d: Date) => new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(d);

export default async function DapuHodsPage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const ctx = await requireAcademicContext(["dapu"]);
  const q = await searchParams;
  const [departments, merges] = await Promise.all([listDepartmentHods(ctx), listDepartmentMerges(ctx)]);
  const waitingMerges = merges.filter((merge) => merge.status === "WAITING_FOR_HOD");
  const empty = departments.filter((department) => !department.hod).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Heads of Department</h1>
        <p className="mt-1 text-sm text-gray-800">Appoint one HOD per department from its approved lecturers. A HOD approves lecturers, appoints level advisers and approves results for their department. Nobody signs up as HOD.</p>
        {empty > 0 && <p className="mt-2 text-sm text-gray-800">{empty} department{empty === 1 ? " has" : "s have"} no HOD. Until one is appointed, your institution admin approves that department&apos;s lecturers.</p>}
      </div>
      {q.ok && <div role="status" className="rounded-xl border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-900">{q.ok}</div>}
      {q.error && <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">{q.error}</div>}

      {waitingMerges.length > 0 && (
        <section className="space-y-3" aria-labelledby="merges-title">
          <h2 id="merges-title" className="text-lg font-semibold text-gray-900">Department merges waiting for you</h2>
          {waitingMerges.map((merge) => (
            <form key={merge.id} action={completeMergeAction} className="rounded-2xl border border-amber-300 bg-amber-50 p-4 space-y-3">
              <input type="hidden" name="mergeId" value={merge.id} />
              <p className="text-sm text-amber-950"><strong>{merge.from}</strong> is merging into <strong>{merge.into}</strong> (started {fmt(merge.createdAt)}). Choose the merged department&apos;s HOD to complete it. Its programmes, students, lecturers and courses then move to {merge.into}, and both current HOD appointments end.</p>
              {merge.candidates.length === 0 ? (
                <p className="text-sm text-amber-950">Neither department has an approved lecturer who can be HOD yet.</p>
              ) : (
                <>
                  <div className="flex flex-wrap items-end gap-3">
                    <label className="block text-xs font-semibold text-gray-800">HOD of the merged department
                      <Dropdown name="hodUserId" required placeholder="Choose a lecturer" className="mt-1 w-80"
                        options={merge.candidates.map((c) => ({ value: c.userId, label: `${c.name} (${c.department}${c.isHod ? ", HOD" : ""}${c.isAdviser ? ", level adviser" : ""})` }))} />
                    </label>
                    <SubmitButton pendingLabel="Completing…" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Choose HOD and complete merge</SubmitButton>
                  </div>
                  {merge.candidates.some((c) => c.isAdviser) && (
                    <label className="flex items-center gap-2 text-sm text-amber-950"><input type="checkbox" name="confirmEndAdviser" value="yes" /> If I choose a level adviser, end their adviser role</label>
                  )}
                </>
              )}
            </form>
          ))}
        </section>
      )}

      {departments.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-800">Your institution admin hasn&apos;t added any departments yet.</div>
      ) : (
        <ul className="space-y-3">
          {departments.map((department) => {
            const advisers = department.candidates.filter((candidate) => candidate.advises.length);
            return (
              <li key={department.id} className="rounded-2xl border border-gray-200 bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-gray-900">{department.name} <span className="font-normal text-gray-600">({department.code})</span></p>
                    <p className="text-sm text-gray-700">{department.college.name}</p>
                  </div>
                  {department.hod && (
                    <form action={removeHodAction} className="flex flex-wrap items-center gap-3">
                      <span className="text-sm text-gray-900">HOD: <strong>{department.hod.name}</strong> since {fmt(department.hod.since)}</span>
                      <input type="hidden" name="departmentId" value={department.id} />
                      <input type="hidden" name="expectedUserId" value={department.hod.userId} />
                      <SubmitButton pendingLabel="Removing…" className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-semibold text-gray-800 hover:bg-gray-50">Remove HOD</SubmitButton>
                    </form>
                  )}
                </div>
                {!department.hod && (
                  department.candidates.length === 0 ? (
                    <p className="mt-3 text-sm text-gray-700">No approved lecturers in this department yet. Lecturers sign up, then your institution admin approves them.</p>
                  ) : (
                    <form action={appointHodAction} className="mt-3 space-y-3">
                      <input type="hidden" name="departmentId" value={department.id} />
                      <div className="flex flex-wrap items-end gap-3">
                        <label className="block text-xs font-semibold text-gray-800">Lecturer
                          <Dropdown name="userId" required placeholder="Choose a lecturer" className="mt-1 w-72"
                            options={department.candidates.map((candidate) => ({ value: candidate.userId, label: `${candidate.name}${candidate.advises.length ? " (level adviser)" : ""}` }))} />
                        </label>
                        <SubmitButton pendingLabel="Appointing…" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Appoint HOD</SubmitButton>
                      </div>
                      {advisers.length > 0 && (
                        <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                          <p>A HOD can&apos;t also be a level adviser. Appointing one of these ends their adviser role for this session:</p>
                          <ul className="mt-1 list-disc pl-5">{advisers.map((candidate) => <li key={candidate.userId}>{candidate.name}: {candidate.advises.join(", ")}</li>)}</ul>
                          <label className="mt-2 flex items-center gap-2"><input type="checkbox" name="confirmEndAdviser" value="yes" /> I understand, end their adviser role if I appoint one of them</label>
                        </div>
                      )}
                    </form>
                  )
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
