import StudentPage from "@/features/institution-admin/views/StudentPageView";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <StudentPage id={(await params).id} edit />;
}
