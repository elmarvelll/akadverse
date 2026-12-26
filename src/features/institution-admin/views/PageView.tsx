// The institution admin area (todo/roles-and-onboarding.md). A placeholder until phase 4
// builds the setup checklist. The server check runs here, on every request: the proxy
// only routes by the role on the session.
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireInstitutionAdmin } from "@/lib/admin";
import { ServiceError } from "@/lib/service-error";
import SignOutButton from "@/features/institution-admin/components/SignOutButton";

export default async function InstitutionAdminPage() {
  try {
    await requireInstitutionAdmin();
  } catch (error) {
    if (!(error instanceof ServiceError)) throw error;
    if (error.status === 401) redirect("/login");
    if (error.status !== 403) throw error;
    return (
      <main className="mx-auto max-w-xl px-6 py-16">
        <h1 className="text-2xl font-semibold text-gray-900">Institution admin access required</h1>
        <p className="mt-3 text-gray-600">This account isn&apos;t an institution admin account.</p>
        <Link className="mt-6 inline-block text-blue-600 hover:text-blue-700" href="/login">Sign in with an institution admin account</Link>
      </main>
    );
  }
  return (
    <main className="mx-auto max-w-xl px-6 py-16">
      <h1 className="text-2xl font-semibold text-gray-900">Institution admin</h1>
      <p className="mt-3 text-gray-600">Your setup checklist will appear here. You&apos;ll use it to add your school&apos;s email domains, colleges, departments, programmes and semester names.</p>
      <div className="mt-8"><SignOutButton /></div>
    </main>
  );
}
