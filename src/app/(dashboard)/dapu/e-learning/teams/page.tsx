import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { dapuTeams } from "@/services/institutions/dapu-delegations";
import Teams from "@/features/e-learning/dapu/teams/Teams";
import { ServiceError } from "@/lib/service-error";
import { PageHeading, panel } from "@/features/e-learning/dapu/components/PageParts";
export default async function TeamsPage() {
  const ctx = await requireAcademicContext(["dapu"], "MANAGE_TEAMS");
  const result = await dapuTeams(ctx).then(
    data => ({ data, message: null }),
    (error: unknown) => {
      if (!(error instanceof ServiceError) || error.status !== 503) throw error;
      return { data: null, message: error.message };
    },
  );
  if (!result.data) return <div className="space-y-5"><PageHeading title="Teams" description="Manage delegated DAPU staff access." /><p role="status" className={panel}>{result.message}</p></div>;
  return <Teams initial={JSON.parse(JSON.stringify(result.data))} />;
}
