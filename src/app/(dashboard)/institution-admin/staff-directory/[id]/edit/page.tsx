import StaffPage from "@/features/institution-admin/views/StaffPageView";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <StaffPage id={(await params).id} edit />;
}
