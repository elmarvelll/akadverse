// One lecturer's page, or the page for editing them. The details are read by the page itself; this only checks who is asking.
import StaffDetailsSection from "@/features/institution-admin/components/StaffDetailsSection";
import StaffEditSection from "@/features/institution-admin/components/StaffEditSection";
import { AccessDenied, loadForAdmin } from "@/features/institution-admin/views/access";

export default async function StaffPage({ id, edit = false }: { id: string; edit?: boolean }) {
  const result = await loadForAdmin(() => null);
  if ("denied" in result) return <AccessDenied message={result.denied} />;
  return edit ? <StaffEditSection key={id} id={id} /> : <StaffDetailsSection key={id} id={id} />;
}
