// One page of the institution admin area (todo/roles-and-onboarding.md, phase 4). Every page loads the same overview.
import { readOverview } from "@/services/institutions/school-admin/overview.service";
import AdminArea from "@/features/institution-admin/components/AdminArea";
import type { InstitutionAdminPageKey } from "@/features/institution-admin/components/pages";
import { AccessDenied, loadForAdmin } from "@/features/institution-admin/views/access";

export default async function InstitutionAdminPage({ page }: { page: InstitutionAdminPageKey }) {
  const result = await loadForAdmin(readOverview);
  if ("denied" in result) return <AccessDenied message={result.denied} />;
  return <AdminArea initial={result.data} page={page} />;
}
