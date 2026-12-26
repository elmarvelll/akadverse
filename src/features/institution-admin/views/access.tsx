// The server check for the institution admin area, used by its layout and by every page: the proxy only routes by the
// role on the session, and a layout isn't rendered again when moving between pages.
import Link from "next/link";
import { redirect } from "next/navigation";
import { ServiceError } from "@/lib/service-error";
import { requireSchoolAdmin, type SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import SignOutButton from "@/features/institution-admin/components/SignOutButton";

/** Runs `load` for the signed-in institution admin. Signed out goes to /login; anyone else gets the reason they were refused. */
export async function loadForAdmin<T>(load: (admin: SchoolAdmin) => T | Promise<T>): Promise<{ data: T } | { denied: string }> {
  try {
    return { data: await load(await requireSchoolAdmin()) };
  } catch (error) {
    if (!(error instanceof ServiceError)) throw error;
    if (error.status === 401) redirect("/login");
    if (error.status !== 403) throw error;
    return { denied: error.message };
  }
}

export function AccessDenied({ message }: { message: string }) {
  return (
    <div className="mx-auto max-w-xl px-6 py-16">
      <h1 className="text-2xl font-semibold text-gray-900">Institution admin access required</h1>
      <p className="mt-3 text-gray-600">{message}</p>
      <Link className="mt-6 inline-block text-blue-600 hover:text-blue-700" href="/login">Sign in with an institution admin account</Link>
      <div className="mt-8"><SignOutButton /></div>
    </div>
  );
}
