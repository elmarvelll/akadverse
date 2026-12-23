// The super admin's queue of university requests (roles plan, phase 3). Oldest first, so nobody waits longest.
import Link from "next/link";
import { requireSuperAdmin } from "@/lib/admin";
import { listRequests } from "@/services/institutions/onboarding/review.service";
import { ElearningTabs } from "@/features/admin/e-learning/ElearningTabs";

const filters = [["REQUESTED", "Waiting for review"], ["REJECTED", "Rejected"], ["APPROVED", "Approved"]] as const;

export default async function RequestsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireSuperAdmin();
  const { status, requests, counts } = await listRequests((await searchParams).status);
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">E-Learning</h1>
      <ElearningTabs current="requests" pending={counts.REQUESTED} />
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
        <ul className="divide-y rounded-xl border border-gray-200 bg-white">
          {requests.map((request) => (
            <li key={request.id}>
              <Link href={`/super-admin/e-learning/requests/${request.id}`} className="flex flex-wrap items-center justify-between gap-2 p-4 hover:bg-gray-50">
                <span><span className="block font-medium text-gray-900">{request.universityName}</span>
                  <span className="text-sm text-gray-500">{request.fullName}, {request.jobTitle} · {request.email}</span></span>
                <span className="text-sm text-gray-500">{request.submittedAt ? `Sent ${request.submittedAt.toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}` : ""}{request.submissions > 1 ? ` · sent ${request.submissions} times` : ""}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
