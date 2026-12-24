// Where staff wait for approval (roles plan, phase 5). The proxy sends staff here until they're approved; a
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
  const reviewer = status.role === "dapu" ? "your university's ICT admin" : "your HOD (or, if your department has none yet, your university's ICT admin)";
  return (
    <main className="mx-auto max-w-xl px-6 py-16">
      {status.status === "PENDING" ? (
        <>
          <h1 className="text-2xl font-semibold text-gray-900">Waiting for approval</h1>
          <p className="mt-3 text-gray-700">Your {role} account at <strong>{status.university}</strong> is waiting for {reviewer} to approve it. We&apos;ll email you as soon as they do.</p>
          <p className="mt-3 text-sm text-gray-500">Until then you can&apos;t use AkadVerse with this account.</p>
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
