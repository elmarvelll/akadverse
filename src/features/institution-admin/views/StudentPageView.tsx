// One student's page, or the page for editing them. The details are read by the page itself; this only checks who is asking.
import StudentDetailsSection from "@/features/institution-admin/components/StudentDetailsSection";
import StudentEditSection from "@/features/institution-admin/components/StudentEditSection";
import { AccessDenied, loadForAdmin } from "@/features/institution-admin/views/access";

export default async function StudentPage({ id, edit = false }: { id: string; edit?: boolean }) {
  const result = await loadForAdmin(() => null);
  if ("denied" in result) return <AccessDenied message={result.denied} />;
  return edit ? <StudentEditSection key={id} id={id} /> : <StudentDetailsSection key={id} id={id} />;
}
