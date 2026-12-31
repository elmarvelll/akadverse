import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { departmentHodPage } from "@/services/e-learning/hod-appointments/hod-directory.service";
import { listDepartmentMerges } from "@/services/e-learning/academic-structure/department-merge.service";
import { completeMergeAction } from "../actions";
import SubmitButton from "@/features/e-learning/shared/components/SubmitButton";
import { Dropdown } from "@/components/dropdown";
import { PageHeading, panel } from "../../components/PageParts";
import { MotionPage } from "../../components/MotionPrimitives";
import HodDirectory from "../HodDirectory";
const fmt = (d: Date) => new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(d);
export default async function DapuHodsPage() {
  const ctx = await requireAcademicContext(["dapu"]);
  const [initial, merges] = await Promise.all([departmentHodPage(ctx), listDepartmentMerges(ctx, { waitingOnly: true })]);
  const waitingMerges = merges.filter(merge => merge.status === "WAITING_FOR_HOD");
  return <MotionPage><PageHeading title="Heads of Department" description="Assign or remove departmental HOD appointments. Academic Setup remains available without an active session or semester." />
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

    <section className={panel}><HodDirectory initial={initial} /></section>
  </MotionPage>;
}
