// The super admin's queue of email domain changes: an institution admin asked to change a domain that was already saved.
import { requireSuperAdmin } from "@/lib/admin";
import { listRequests } from "@/services/institutions/onboarding/review.service";
import { listDomainChanges } from "@/services/institutions/school-admin/domain-changes.service";
import { ElearningTabs } from "@/features/admin/e-learning/ElearningTabs";
import DomainChangeDecision from "./DomainChangeDecision";

const day = (date: Date | null) => date?.toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" }) ?? "";

export default async function DomainChangesPage() {
  await requireSuperAdmin();
  const [{ counts }, { waiting, decided }] = await Promise.all([listRequests("REQUESTED"), listDomainChanges()]);
  const summary = (change: (typeof waiting)[number]) => (
    <div className="min-w-0">
      <h3 className="font-semibold text-gray-900">{change.institution.name}</h3>
      <p className="mt-1 break-words text-sm text-gray-700">{change.group}: {change.fromDomain} → <strong className="font-semibold text-gray-900">{change.toDomain}</strong></p>
      <p className="mt-1 break-words text-xs text-gray-500">Asked {day(change.createdAt)}{change.requestedBy && ` by ${change.requestedBy.name} (${change.requestedBy.email})`}</p>
    </div>
  );
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">E-Learning</h1>
      <ElearningTabs current="domain-changes" pending={counts.REQUESTED} pendingDomains={waiting.length} />
      <p className="mb-4 max-w-2xl text-sm text-gray-600">Universities asking to change an email domain they already saved. The current one stays in use until you approve. Existing accounts keep working either way.</p>
      {waiting.length === 0 ? (
        <p className="rounded-xl border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">No domain changes waiting.</p>
      ) : (
        <ul className="space-y-3">
          {waiting.map((change) => (
            <li key={change.id} className="rounded-xl border border-gray-200 bg-white p-5">
              {summary(change)}
              <DomainChangeDecision id={change.id} university={change.institution.name} domain={change.toDomain} />
            </li>
          ))}
        </ul>
      )}
      {decided.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 font-semibold text-gray-900">Latest decisions</h2>
          <ul className="divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white">
            {decided.map((change) => (
              <li key={change.id} className="flex flex-wrap items-start justify-between gap-3 p-5">
                {summary(change)}
                <div className="max-w-sm text-sm text-gray-600">
                  <p className={change.status === "APPROVED" ? "font-medium text-green-700" : "font-medium text-red-700"}>{change.status === "APPROVED" ? "Approved" : "Rejected"} {day(change.decidedAt)}</p>
                  {change.decisionReason && <p className="mt-1 break-words">{change.decisionReason}</p>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
