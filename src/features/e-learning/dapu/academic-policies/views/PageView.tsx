import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { displayDate } from "../../academic-session";
import { PageHeading } from "../../components/PageParts";
import { getAcademicPolicies } from "@/services/e-learning/academic-policies/policies.service";
import { saveAcademicPoliciesAction } from "../actions";
import PolicyForm from "../PolicyForm";
import { ServiceError } from "@/lib/service-error";
import { programmeYearsPage } from "@/services/e-learning/academic-structure/programme-years.service";
import ProgrammeSettings from "../ProgrammeSettings";
import OperationSettings from "../OperationSettings";
import AppearanceSettings from "../AppearanceSettings";
import { readOperationSettings } from "@/services/e-learning/academic-policies/operation-settings";

export default async function AcademicPoliciesPage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const [scope, q] = await Promise.all([requireAcademicContext(["dapu"]), searchParams]);
  const { policies, unavailable } = await getAcademicPolicies(scope).then(
    policies => ({ policies, unavailable: null }),
    error => { if (error instanceof ServiceError && error.status === 503) return { policies: null, unavailable: error.message }; throw error; },
  );
  const [operationSettings, programmes] = await Promise.all([readOperationSettings(scope), programmeYearsPage(scope)]);
  return <div className="space-y-8">
    <PageHeading title="Configuration Panel" description="Academic policies, programme duration and your workspace appearance." />
    <h2 className="text-lg font-semibold">Academic Policies</h2>
    {q.ok && <p role="status" className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-900">{q.ok}</p>}
    {q.error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">{q.error}</p>}
    {unavailable && <p role="status" className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">{unavailable}</p>}
    <fieldset disabled={!!unavailable} className="min-w-0"><legend className="sr-only">Institution academic policies</legend><PolicyForm action={saveAcademicPoliciesAction} values={policies ? { minimumCreditUnits: policies.minimumCreditUnits, maximumCreditUnits: policies.maximumCreditUnits, minimumAttendancePercentage: Number(policies.minimumAttendancePercentage) } : null} /></fieldset>
    <p className="text-xs text-gray-500">{policies ? `Last saved ${displayDate(policies.updatedAt)}.` : "No institution-wide policy values have been saved yet. Enter the three values to configure them."}</p>
    <ProgrammeSettings initial={programmes} />
    {operationSettings.available ? <OperationSettings initial={operationSettings.values}/> : <p role="status" className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700">{operationSettings.message}</p>}
    <AppearanceSettings />
  </div>;
}
