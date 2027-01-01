// One university request, for a super admin to check by hand and decide (roles plan, phase 3).
import Link from "next/link";
import { requireSuperAdmin } from "@/lib/admin";
import { countryName } from "@/lib/countries";
import { requestDetail } from "@/services/institutions/onboarding/review.service";
import RequestDecision from "@/features/admin/e-learning/requests/RequestDecision";

export default async function RequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireSuperAdmin();
  const request = await requestDetail((await params).id);
  const row = (label: string, value: React.ReactNode) => (
    <div className="grid gap-1 py-2 sm:grid-cols-3"><dt className="text-sm text-gray-500">{label}</dt><dd className="text-sm text-gray-900 sm:col-span-2">{value}</dd></div>
  );
  const doc = (label: string, link: { url: string; name: string } | null, note?: string) => row(label, link
    ? <a href={link.url} target="_blank" rel="noreferrer noopener" className="text-blue-600 hover:text-blue-700">Open {link.name}</a>
    : <span className="text-gray-500">{note ?? "Not provided"}</span>);
  return (
    <div className="max-w-3xl space-y-6">
      <Link href="/super-admin/e-learning/requests" className="text-sm text-blue-600 hover:text-blue-700">← All requests</Link>
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{request.universityName}</h1>
        <p className="mt-1 text-sm text-gray-500">Status: {request.status.toLowerCase()}{request.submissions > 1 ? ` · sent ${request.submissions} times` : ""}</p>
      </div>
      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="mb-2 font-semibold">Requester</h2>
        <dl className="divide-y divide-gray-100">
          {row("Name", `${request.firstName} ${request.lastName}`)}
          {row("Job title", request.jobTitle)}
          {row("Phone", <a href={`tel:${request.phone.replace(/[^+\d]/g, "")}`} className="text-blue-600">{request.phone}</a>)}
          {row("Login email", request.email)}
          {row("Staff ID number", request.staffId)}
          {row("Address", request.address ? [request.address, request.city, request.state, countryName(request.countryCode)].join(", ") : "Not provided")}
          {row("Website they gave", request.website ? <a href={request.website} target="_blank" rel="noreferrer noopener" className="break-all text-blue-600">{request.website}</a> : "Not provided")}
          {row("Private university", request.isPrivate ? "Yes" : "No")}
          {row("Official websites", request.websites.length ? request.websites.map((site) => <a key={site} href={site} target="_blank" rel="noreferrer noopener" className="mr-3 text-blue-600">{site}</a>) : "None listed")}
          {row("University domains", request.domains.join(", ") || "None listed")}
          {request.existingInstitution && row("Already on AkadVerse", `${request.existingInstitution.name} (${request.existingInstitution.stage.toLowerCase().replace("_", " ")}). Approving adds the admin; its users keep working.`)}
        </dl>
      </section>
      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="mb-2 font-semibold">Documents</h2>
        <p className="mb-2 text-xs text-gray-500">Links work for one minute. Reload the page for new ones.</p>
        <dl className="divide-y divide-gray-100">
          {doc("Logo", request.documents.logo)}
          {doc("Official letter", request.documents.letter)}
          {doc("Staff ID card", request.documents.staffId, request.status === "REQUESTED" ? "Not provided" : "Deleted after the decision")}
          {doc("NUC licence", request.documents.nucLicence, request.isPrivate ? "Not provided" : "Not needed (public university)")}
        </dl>
      </section>
      {/* One element for both, so its confirmation and link stay on screen when approving refreshes the page. */}
      {(request.status === "REQUESTED" || request.status === "APPROVED") && <RequestDecision id={request.id} isPrivate={request.isPrivate} approved={request.status === "APPROVED"} />}
      {request.status === "REJECTED" && <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Rejected: {request.decisionReason}</p>}
    </div>
  );
}
