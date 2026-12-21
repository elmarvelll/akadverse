import { requireInstitutionAdmin } from "@/services/institutions/admin";
import InstitutionsPanel from "@/features/institutions/institution-management/components/InstitutionsPanel";

export default async function AdminELearningPage() {
  await requireInstitutionAdmin();
  return <div>
    <h1 className="text-2xl font-bold text-gray-900">E-Learning</h1>
    <nav aria-label="E-Learning administration" className="my-6 border-b">
      <span className="inline-block border-b-2 border-blue-600 px-4 py-3 font-semibold text-blue-700">Institutions</span>
    </nav>
    <InstitutionsPanel />
  </div>;
}
