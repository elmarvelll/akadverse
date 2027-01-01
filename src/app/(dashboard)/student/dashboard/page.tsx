import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { workspaceModules } from "@/services/institutions/modules";
import StudentWorkspace from "@/features/workspace/student/views/PageView";

// The cards' states (on, setting up, off) come with the page, so they're right on the first paint instead of
// switching a moment later. If they can't be read here, the page asks for them itself, as before.
export default async function StudentDashboardPage() {
  const session = await getServerSession(authOptions);
  const modules = session?.user?.id ? await workspaceModules(session.user.id).catch(() => null) : null;
  return <StudentWorkspace initialModules={modules} />;
}
