// The institution admin area (todo/roles-and-onboarding.md, phase 4): the setup checklist, then sign-up and admins.
// The server check runs here, on every request: the proxy only routes by the role on the session.
import Link from "next/link";
import { redirect } from "next/navigation";
import { ServiceError } from "@/lib/service-error";
import { requireSchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { readOverview, type AdminOverview } from "@/services/institutions/school-admin/overview.service";
import SignOutButton from "@/features/institution-admin/components/SignOutButton";
import AdminArea from "@/features/institution-admin/components/AdminArea";

export default async function InstitutionAdminPage() {
  let overview: AdminOverview;
  try {
    overview = await readOverview(await requireSchoolAdmin());
  } catch (error) {
    if (!(error instanceof ServiceError)) throw error;
    if (error.status === 401) redirect("/login");
    if (error.status !== 403) throw error;
    return (
      <main className="mx-auto max-w-xl px-6 py-16">
        <h1 className="text-2xl font-semibold text-gray-900">Institution admin access required</h1>
        <p className="mt-3 text-gray-600">{error.message}</p>
        <Link className="mt-6 inline-block text-blue-600 hover:text-blue-700" href="/login">Sign in with an institution admin account</Link>
        <div className="mt-8"><SignOutButton /></div>
      </main>
    );
  }
  return <AdminArea initial={overview} />;
}
