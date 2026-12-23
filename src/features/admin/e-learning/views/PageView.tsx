import { requireSuperAdmin } from "@/lib/admin";
import { prisma } from "@/lib/database/prisma";
import InstitutionsPanel from "@/features/institutions/institution-management/components/InstitutionsPanel";
import { ElearningTabs } from "@/features/admin/e-learning/ElearningTabs";

export default async function AdminELearningPage() {
  await requireSuperAdmin();
  const pending = await prisma.institutionRequest.count({ where: { status: "REQUESTED" } });
  return <div>
    <h1 className="text-2xl font-bold text-gray-900">E-Learning</h1>
    <ElearningTabs current="institutions" pending={pending} />
    <InstitutionsPanel />
  </div>;
}
