import Link from "next/link";
import { redirect } from "next/navigation";
import { requireSuperAdmin } from "@/lib/admin";
import { ServiceError } from "@/lib/service-error";

export default async function AdminAccessLayout({ children }: { children: React.ReactNode }) {
  try {
    await requireSuperAdmin();
  } catch (error) {
    if (!(error instanceof ServiceError)) throw error;
    if (error.status === 401) redirect("/login");
    if (error.status !== 403) throw error;
    return <main className="mx-auto max-w-xl px-6 py-16"><h1 className="text-2xl font-semibold">Admin access required</h1><p className="mt-3">This account does not have administrative access.</p><Link className="mt-6 inline-block text-blue-600" href="/login">Sign in with an authorized account</Link></main>;
  }
  return children;
}
