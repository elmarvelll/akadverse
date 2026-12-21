// src/features/admin/dashboard/views/PageView.tsx
//
// Landing page for the "admin" role — src/proxy.ts sends anyone whose
// session role is "admin" here. Not built out yet, so it shows a
// lightweight placeholder (see ComingSoon component).

import ComingSoon from "@/features/workspace/shared/components/shared/ComingSoon";

export default function AdminDashboardPage() {
  return <ComingSoon portalName="Admin Portal" />;
}
