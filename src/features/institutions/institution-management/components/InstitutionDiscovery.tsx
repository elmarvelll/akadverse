import { useState } from "react";
import { Dropdown } from "@/components/dropdown";
import type { DirectoryPage, DiscoveredInstitution } from "../types";
import { InstitutionPager } from "./InstitutionPager";
import { cardClass, primaryButtonClass } from "./styles";

type Props = {
  directory: DirectoryPage;
  query: string;
  page: number;
  busy: boolean;
  onPageChange: (page: number) => void;
  onApprove: (institution: DiscoveredInstitution, domain: string) => void;
};

export function InstitutionDiscovery({ directory, query, page, busy, onPageChange, onApprove }: Props) {
  const results = directory.results;
  const [domains, setDomains] = useState<Record<string, string>>({});
  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-500">Directory inclusion does not establish accreditation. Approval starts setup only: nobody can sign up until the school&apos;s admin finishes setup and opens sign-up.</p>
      {!results.length && <p className={`${cardClass} text-sm text-gray-500`}>{query.trim() ? "No matching institutions found." : "The university directory is empty."}</p>}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {results.map(institution => {
          const domain = domains[institution.key] ?? institution.domains[0] ?? "";
          return (
            <article key={institution.key} className={`${cardClass} flex flex-col gap-3`}>
              <div><h3 className="font-semibold">{institution.name}</h3><p className="mt-1 text-sm text-gray-500">{institution.country}</p></div>
              {institution.websites.map(url => <a key={url} className="break-all text-sm text-blue-600 underline" href={url} target="_blank" rel="noopener noreferrer">{url}</a>)}
              <label className="mt-auto block text-sm font-medium">Default email domain
                <Dropdown className="mt-1.5" value={domain} disabled={busy || institution.alreadyApproved || !institution.domains.length} placeholder="No available domains" options={institution.domains.map(value => ({ value, label: value }))} onChange={value => setDomains(previous => ({ ...previous, [institution.key]: value }))} />
              </label>
              {institution.alreadyApproved
                ? <p className="text-sm font-medium text-green-700">Already approved</p>
                : <button type="button" className={`${primaryButtonClass} self-start`} disabled={busy || !domain || !institution.domains.includes(domain)} onClick={() => onApprove(institution, domain)}>Approve institution</button>}
              {!institution.domains.length && <p className="text-sm text-amber-700">A valid directory domain is required for approval.</p>}
            </article>
          );
        })}
      </div>
      <InstitutionPager total={directory.total} page={page} pageSize={directory.pageSize} busy={busy} label="Directory pages" onPageChange={onPageChange} />
    </div>
  );
}
