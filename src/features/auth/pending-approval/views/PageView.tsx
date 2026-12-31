// Where staff who signed up before the staff list decided it wait for approval. The proxy sends them here until then; a
// rejected applicant sees the reason. Nothing staff-only works meanwhile (checked by the services themselves).
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { myStaffStatus } from "@/services/institutions/staff-approval/staff-approval.service";
import SignOutButton from "@/features/institution-admin/components/SignOutButton";

export default async function PendingApprovalPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");
  const status = await myStaffStatus(session.user.id);
  if (!status || status.status === "APPROVED") redirect("/");
  const role = status.role === "dapu" ? "DAPU" : "lecturer";
  return (
    <main className="mx-auto max-w-xl px-6 py-16">
      {status.status === "PENDING" ? (
        <>
          <h1 className="text-2xl font-semibold text-gray-900">Waiting for approval</h1>
          <p className="mt-3 text-gray-700">Your {role} account at <strong>{status.university}</strong> isn&apos;t approved yet. It opens as soon as your university&apos;s admin adds your school email to its staff list, and we&apos;ll email you then.</p>
          <p className="mt-3 text-sm text-gray-500">If you&apos;ve been waiting a while, ask your university&apos;s ICT department to add you.</p>
        </>
      ) : (
        <>
          <h1 className="text-2xl font-semibold text-gray-900">Your account wasn&apos;t approved</h1>
          <p className="mt-3 text-gray-700">Your {role} account at <strong>{status.university}</strong> wasn&apos;t approved.</p>
          {status.reason && <blockquote className="mt-3 rounded-lg bg-gray-50 p-3 text-sm text-gray-800">{status.reason}</blockquote>}
          <p className="mt-3 text-sm text-gray-500">If you think this is a mistake, contact your university&apos;s ICT department.</p>
        </>
      )}
      <div className="mt-8"><SignOutButton /></div>
    </main>
  );
}
