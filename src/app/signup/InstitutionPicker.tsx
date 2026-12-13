"use client";

import { useEffect, useState } from "react";
import api from "@/lib/axios";
import { AuthSelect } from "../components/auth-select";
import { SignupLoadError } from "./SignupFormLoading";
import type { AccountTypeRole } from "@/lib/account-domains";

export interface InstitutionSelection { id: string; role: AccountTypeRole; domain: string; academicAvailable: boolean }
interface ApprovedInstitution { id: string; name: string; country: string }

export default function InstitutionPicker({ role, isDarkMode, onChange, onLoadingChange }: {
  role: AccountTypeRole;
  isDarkMode: boolean;
  onChange: (selection: InstitutionSelection | null) => void;
  onLoadingChange: (loading: boolean) => void;
}) {
  const [rows, setRows] = useState<ApprovedInstitution[]>([]);
  const [id, setId] = useState("");
  const [listError, setListError] = useState("");
  const [configurationError, setConfigurationError] = useState<{ id: string; role: AccountTypeRole; message: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [listAttempt, setListAttempt] = useState(0);
  const [configurationAttempt, setConfigurationAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function loadInstitutions() {
      try {
        const approved = new Map<string, ApprovedInstitution>();
        for (let page = 1; page <= 1000; page++) {
          const { data } = await api.get<{ institutions: ApprovedInstitution[]; hasMore?: boolean }>("/signup/institutions", {
            params: { page }, signal: controller.signal, timeout: 10000,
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
  }, [listAttempt]);

  useEffect(() => {
    if (!id) { onLoadingChange(false); return; }
    const controller = new AbortController();
    onLoadingChange(true);
    api.get<{ domain: string; academicAvailable: boolean }>("/signup/institutions", {
      params: { id, role }, signal: controller.signal, timeout: 10000,
    }).then(({ data }) => {
      if (!controller.signal.aborted) {
        setConfigurationError(null);
        onChange({ id, role, domain: data.domain, academicAvailable: data.academicAvailable });
      }
    }).catch(() => {
      if (!controller.signal.aborted) {
        onChange(null);
        setConfigurationError({ id, role, message: "We couldn't prepare signup for this institution. Please try again." });
      }
    }).finally(() => { if (!controller.signal.aborted) onLoadingChange(false); });
    return () => controller.abort();
  }, [id, role, configurationAttempt, onChange, onLoadingChange]);

  return (
    <div className="space-y-3">
      <AuthSelect
        id="su-institution" label="Institution" placeholder="Select an approved institution"
        isDarkMode={isDarkMode} loading={loading} value={id} disabled={!rows.length}
        onChange={value => { setConfigurationError(null); onChange(null); onLoadingChange(true); setId(value); }}
        options={rows.map(row => ({ value: row.id, label: `${row.name} (${row.country})` }))}
      />
      {loading && <p role="status" className={`text-xs ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>Loading approved institutions…</p>}
      {listError && <SignupLoadError isDarkMode={isDarkMode} message={listError} onRetry={() => { setListError(""); setLoading(true); setListAttempt(n => n + 1); }} />}
      {configurationError?.id === id && configurationError.role === role && <SignupLoadError isDarkMode={isDarkMode} message={configurationError.message} onRetry={() => { setConfigurationError(null); onLoadingChange(true); setConfigurationAttempt(n => n + 1); }} />}
      {!loading && !rows.length && !listError && <p className={`text-sm ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>No approved institutions are available yet.</p>}
    </div>
  );
}
