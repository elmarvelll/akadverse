// The super admin's queue of university requests (roles plan, phase 3). Oldest first, so nobody waits longest.
import Link from "next/link";
import { requireSuperAdmin } from "@/lib/admin";
import { listRequests } from "@/services/institutions/onboarding/review.service";
import { countPendingDomainChanges } from "@/services/institutions/school-admin/domain-changes.service";
import { ElearningTabs } from "@/features/admin/e-learning/ElearningTabs";

const filters = [["REQUESTED", "Waiting for review"], ["REJECTED", "Rejected"], ["APPROVED", "Approved"]] as const;

export default async function RequestsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireSuperAdmin();
  const [{ status, requests, counts }, pendingDomains] = await Promise.all([listRequests((await searchParams).status), countPendingDomainChanges()]);
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">E-Learning</h1>
      <ElearningTabs current="requests" pending={counts.REQUESTED} pendingDomains={pendingDomains} />
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter requests">
        {filters.map(([value, label]) => (
          <Link key={value} href={`/super-admin/e-learning/requests?status=${value}`} aria-current={status === value ? "true" : undefined}
            className={`rounded-full border px-3 py-1.5 text-sm ${status === value ? "border-blue-600 bg-blue-50 font-medium text-blue-700" : "border-gray-300 text-gray-700 hover:bg-gray-50"}`}>
            {label} ({counts[value] ?? 0})
          </Link>
        ))}
      </div>
      {requests.length === 0 ? (
        <p className="rounded-xl border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">No requests here.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                <th scope="col" className="px-4 py-3">Name</th>
                <th scope="col" className="px-4 py-3">Email</th>
                <th scope="col" className="px-4 py-3">Institution</th>
                <th scope="col" className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {requests.map((request) => (
                // The institution link covers the whole row, so any cell opens the request.
                <tr key={request.id} className="relative hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <span className="block text-gray-900">{request.firstName} {request.lastName}</span>
                    <span className="text-xs text-gray-500">{request.jobTitle}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-700">{request.email}</td>
                  <td className="px-4 py-3">
                    <Link href={`/super-admin/e-learning/requests/${request.id}`} className="font-medium text-gray-900 after:absolute after:inset-0 after:content-['']">{request.universityName}</Link>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-gray-500">
                    {request.submittedAt ? request.submittedAt.toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                    {request.submissions > 1 && <span className="block text-xs">Sent {request.submissions} times</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
