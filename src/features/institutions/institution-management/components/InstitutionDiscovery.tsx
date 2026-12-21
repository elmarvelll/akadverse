import { useState } from "react";
import { Dropdown } from "@/components/dropdown";
import type { DiscoveredInstitution } from "../types";
import { cardClass, primaryButtonClass } from "./styles";

type Props = { results: DiscoveredInstitution[]; query: string; busy: boolean; onApprove: (institution: DiscoveredInstitution, domain: string) => void };

export function InstitutionDiscovery({ results, query, busy, onApprove }: Props) {
  const [domains, setDomains] = useState<Record<string, string>>({});
  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-500">Directory inclusion does not establish accreditation. Approval enables account registration; academic onboarding is a separate step.</p>
      {!results.length && <p className={`${cardClass} text-sm text-gray-500`}>{query.trim().length < 2 ? "Enter at least two characters to discover institutions." : "No matching institutions found."}</p>}
      <div className="grid gap-4 xl:grid-cols-2">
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
    </div>
  );
}
