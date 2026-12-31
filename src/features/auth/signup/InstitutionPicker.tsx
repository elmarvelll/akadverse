import { clearInstitutionBrowserCache, getInstitutionConfiguration, peekInstitutionConfiguration } from "@/lib/cache/institutions/browser";
import { useEffect, useState } from "react";
import api from "@/lib/http/axios";
import { AuthSelect } from "@/components/auth-select";
import { SignupLoadError } from "@/features/auth/signup/SignupFormLoading";
import type { SignupRole } from "@/services/institutions/policy";

export interface InstitutionSelection { id: string; role: SignupRole; domain: string; academicAvailable: boolean; supportEmail: string | null }
interface ApprovedInstitution { id: string; name: string; country: string }

export default function InstitutionPicker({ role, onChange, onLoadingChange }: {
  role: SignupRole;
  onChange: (selection: InstitutionSelection | null) => void;
  onLoadingChange: (loading: boolean) => void;
}) {
  const [rows, setRows] = useState<ApprovedInstitution[]>([]);
  const [id, setId] = useState("");
  const [listError, setListError] = useState("");
  const [configurationError, setConfigurationError] = useState<{ id: string; role: SignupRole; message: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [listAttempt, setListAttempt] = useState(0);
  const [configurationAttempt, setConfigurationAttempt] = useState(0);

  const audience = role === "student" ? "student" : "staff";
  useEffect(() => {
    const controller = new AbortController();
    async function loadInstitutions() {
      try {
        const approved = new Map<string, ApprovedInstitution>();
        for (let page = 1; page <= 1000; page++) {
          const { data } = await api.get<{ institutions: ApprovedInstitution[]; hasMore?: boolean }>("/signup/institutions", {
            params: { page, audience }, signal: controller.signal, timeout: 10000,
          });
          if (controller.signal.aborted) return;
          for (const institution of data.institutions) approved.set(institution.id, institution);
          if (!data.hasMore) { setRows([...approved.values()]); return; }
        }
        throw new Error("Institution list is too large");
      } catch {
        if (!controller.signal.aborted) setListError("We couldn't load the approved institutions. Please try again.");
      } finally { if (!controller.signal.aborted) setLoading(false); }
    }
    void loadInstitutions();
    return () => controller.abort();
  }, [listAttempt, audience]);

  useEffect(() => {
    if (!id) { onLoadingChange(false); return; }
    let active = true;
    onLoadingChange(!peekInstitutionConfiguration(id));
    // Shared pending requests must not be aborted when just one consumer leaves.
    getInstitutionConfiguration(id).then(configuration => {
      if (!active) return;
      setConfigurationError(null);
      onChange({ id, role, domain: configuration.roleDomains[role] ?? configuration.defaultDomain, academicAvailable: configuration.academicAvailable, supportEmail: configuration.supportEmail ?? null });
    }).catch(() => {
      if (!active) return;
      onChange(null);
      setConfigurationError({ id, role, message: "We couldn't prepare signup for this institution. Please try again." });
    }).finally(() => { if (active) onLoadingChange(false); });
    return () => { active = false; };
  }, [id, role, configurationAttempt, onChange, onLoadingChange]);

  const refreshConfiguration = () => {
    clearInstitutionBrowserCache(id);
    setConfigurationError(null);
    onLoadingChange(true);
    setConfigurationAttempt(n => n + 1);
  };

  return (
    <div className="relative space-y-3">
      <AuthSelect
        id="su-institution" label="Institution" placeholder="Select an approved institution"
        loading={loading} value={id} disabled={!rows.length}
        onChange={value => { if (value === id) return; setConfigurationError(null); onChange(null); onLoadingChange(true); setId(value); }}
        options={rows.map(row => ({ value: row.id, label: `${row.name} (${row.country})` }))}
      />
      {/* Announced only: the dropdown itself shows "Loading…", and a visible line here would move the fields below it. */}
      <p role="status" className="sr-only">{loading ? "Loading approved institutions…" : ""}</p>
      {listError && <SignupLoadError message={listError} onRetry={() => { setListError(""); setLoading(true); setListAttempt(n => n + 1); }} />}
      {configurationError?.id === id && configurationError.role === role && <SignupLoadError message={configurationError.message} onRetry={refreshConfiguration} />}
      {id && !configurationError && <button type="button" className="akv-link text-[13px]" onClick={refreshConfiguration}>Refresh institution settings</button>}
      {!loading && !rows.length && !listError && <p className="akv-hint">No approved institutions are available yet.</p>}
    </div>
  );
}
