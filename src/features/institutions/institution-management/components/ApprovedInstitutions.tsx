import { INSTITUTIONS_PAGE_SIZE } from "../api";
import type { InstitutionListing, ManagedInstitution } from "../types";
import { cardClass, primaryButtonClass, secondaryButtonClass } from "./styles";

type Props = {
  listing: InstitutionListing;
  page: number;
  busy: boolean;
  onPageChange: (page: number) => void;
  onEdit: (institution: ManagedInstitution) => void;
  onStatusChange: (institution: ManagedInstitution) => void;
};

export function ApprovedInstitutions({ listing, page, busy, onPageChange, onEdit, onStatusChange }: Props) {
  const pages = Math.max(1, Math.ceil(listing.filteredTotal / INSTITUTIONS_PAGE_SIZE));
  return (
    <div className="space-y-5">
      {!listing.institutions.length && <p className={`${cardClass} text-sm text-gray-500`}>No institutions match your search.</p>}
      <div className="grid gap-4 xl:grid-cols-2">
        {listing.institutions.map(institution => (
          <article key={institution.id} className={`${cardClass} flex flex-col gap-4`}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-semibold">{institution.name}</h3>
                <p className="mt-1 text-sm text-gray-500">{institution.country}</p>
              </div>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${institution.isActive ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-800"}`}>
                {institution.isActive ? "Active" : "Suspended"}
              </span>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="col-span-2"><dt className="text-gray-500">Default email domain</dt><dd className="mt-1 break-all font-medium">@{institution.defaultDomain}</dd></div>
              <div><dt className="text-gray-500">Members</dt><dd className="mt-1 font-medium">{institution._count.memberships}</dd></div>
              <div><dt className="text-gray-500">E-learning</dt><dd className="mt-1 font-medium">{institution.elearningEnabled ? "Enabled" : "Disabled"}</dd></div>
              <div><dt className="text-gray-500">Approved</dt><dd className="mt-1">{institution.approvedAt ? new Date(institution.approvedAt).toLocaleDateString() : "—"}</dd></div>
              <div><dt className="text-gray-500">Role overrides</dt><dd className="mt-1">{institution.roleDomains.length}</dd></div>
            </dl>
            {institution.website && <a className="break-all text-sm text-blue-600 underline" href={institution.website} target="_blank" rel="noopener noreferrer">{institution.website}</a>}
            <div className="mt-auto flex flex-wrap gap-2 border-t border-gray-100 pt-4">
              <button type="button" className={primaryButtonClass} disabled={busy} onClick={() => onEdit(institution)}>Manage institution</button>
              <button type="button" className={secondaryButtonClass} disabled={busy} onClick={() => onStatusChange(institution)}>{institution.isActive ? "Suspend" : "Reactivate"}</button>
            </div>
          </article>
        ))}
      </div>
      <nav aria-label="Institution pages" className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-500">{listing.filteredTotal} institutions · Page {page} of {Math.max(page, pages)}</p>
        <div className="flex gap-2">
          <button type="button" className={secondaryButtonClass} disabled={busy || page <= 1} onClick={() => onPageChange(page - 1)}>Previous</button>
          <button type="button" className={secondaryButtonClass} disabled={busy || page >= pages} onClick={() => onPageChange(page + 1)}>Next</button>
        </div>
      </nav>
    </div>
  );
}
