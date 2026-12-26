// DAPU — Programme length (roles plan, phase 7). Each programme takes 1 to 7 years; its levels (100 up to years ×
// 100) are what sign-up, course structures, level advisers and results offer.
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { listProgrammeYears } from "@/services/e-learning/academic-structure/programme-years.service";
import { setProgrammeYearsAction } from "@/features/e-learning/dapu/programmes/actions";
import SubmitButton from "@/features/e-learning/shared/components/SubmitButton";
import { Dropdown } from "@/components/dropdown";
import { MAX_PROGRAMME_YEARS, MIN_PROGRAMME_YEARS } from "@/services/e-learning/shared/levels";

const YEARS = Array.from({ length: MAX_PROGRAMME_YEARS - MIN_PROGRAMME_YEARS + 1 }, (_, i) => MIN_PROGRAMME_YEARS + i);

export default async function DapuProgrammesPage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const ctx = await requireAcademicContext(["dapu"]);
  const q = await searchParams;
  const programmes = await listProgrammeYears(ctx);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Programme Length</h1>
        <p className="mt-1 text-sm text-gray-800">Set how many years each programme takes. Its levels follow: a 5-year programme has 100 to 500 Level. Students choose from these levels when they sign up.</p>
      </div>
      {q.ok && <div role="status" className="rounded-xl border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-900">{q.ok}</div>}
      {q.error && <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">{q.error}</div>}

      {programmes.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-800">Your institution admin hasn&apos;t added any programmes yet.</div>
      ) : (
        <ul className="space-y-3">
          {programmes.map((programme) => (
            <li key={programme.id} className="rounded-2xl border border-gray-200 bg-white p-4">
              <form action={setProgrammeYearsAction} className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="font-semibold text-gray-900">{programme.name} <span className="font-normal text-gray-600">({programme.code})</span></p>
                  <p className="text-sm text-gray-700">{programme.department.name} · Levels {programme.levels[0]} to {programme.levels[programme.levels.length - 1]}</p>
                </div>
                <div className="flex flex-wrap items-end gap-2">
                  <input type="hidden" name="programmeId" value={programme.id} />
                  <label className="block text-xs font-semibold text-gray-800">Years
                    <Dropdown name="years" required defaultValue={String(programme.durationYears)} aria-label={`Years for ${programme.name}`} options={YEARS.map((y) => ({ value: String(y), label: `${y} year${y === 1 ? "" : "s"}` }))} className="mt-1 w-36" />
                  </label>
                  <SubmitButton pendingLabel="Saving…" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Save</SubmitButton>
                </div>
              </form>
            </li>
          ))}
        </ul>
      )}
      <p className="text-xs text-gray-700">You can&apos;t shorten a programme while students, course structures or level advisers still use a level it would lose.</p>
    </div>
  );
}
