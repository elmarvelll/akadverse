// The university picker on /onboard: a search box over the public directory (GET /api/onboarding/universities), then the
// chosen name with a tick or cross (is it already on AkadVerse?) and a Change button. A name can't be typed in; only a listed university can join.

"use client";

import { useEffect, useState } from "react";
import api from "@/lib/http/axios";
import { TextInput } from "@/features/auth/shared/components/ui";
import { FieldCheckIcon, FieldCheckMessage, type CheckState } from "@/features/auth/onboard/components/FieldCheck";
import { messageOf, type University } from "@/features/auth/onboard/components/request";

export function UniversitySearch({ value, state, problem, onChange }: { value: University | null; state: CheckState; problem: string | null; onChange: (value: University | null) => void }) {
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<{ query: string; results: University[] }>({ query: "", results: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const searching = !value && query.trim().length >= 2;
  // Results only for the text that's in the box now.
  const results = searching && found.query === query.trim() ? found.results : [];

  useEffect(() => {
    if (!searching) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true); setError("");
      try {
        const { data } = await api.get<{ results: University[] }>("/onboarding/universities", { params: { q: query.trim() }, signal: controller.signal });
        setFound({ query: query.trim(), results: data.results });
      } catch (err) { if (!controller.signal.aborted) setError(messageOf(err, "The university list isn't available right now. Try again in a moment.")); }
      finally { if (!controller.signal.aborted) setLoading(false); }
    }, 250);
    return () => { controller.abort(); clearTimeout(timer); };
  }, [query, searching]);

  if (value) return (
    <>
      <div role="group" aria-label="School name" aria-describedby="onboard-university-status" className={`akv-control px-2.5 ${problem ? "akv-control-error" : ""}`}>
        <span className="min-w-0 flex-1 truncate pr-3 text-[15px] text-[var(--akv-ink)]" title={value.name}>{value.name}</span>
        <FieldCheckIcon state={state} />
        <button type="button" className="akv-link shrink-0 text-[13px]" onClick={() => { onChange(null); setQuery(""); }} aria-label={`Change university (${value.name})`}>Change</button>
      </div>
      <FieldCheckMessage id="onboard-university-status" state={state} problem={problem} okText="This school can be added." />
    </>
  );
  return (
    <div className="relative">
      <TextInput id="onboard-university" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="School name" autoComplete="off" aria-controls="onboard-university-results" />
      {searching && !error && (loading || found.query === query.trim()) && (
        <ul id="onboard-university-results" className="absolute inset-x-0 top-full z-20 mt-1.5 max-h-60 overflow-auto shadow-lg rounded-[var(--akv-control-radius)] border border-[var(--akv-field-line)] bg-[var(--akv-field)] text-sm" aria-label="Matching universities">
          {loading && <li className="px-2.5 py-2.5 text-[var(--akv-ink-3)]">Searching…</li>}
          {!loading && results.length === 0 && <li className="px-2.5 py-2.5 text-[var(--akv-ink-3)]">No university matches. If yours isn&apos;t listed, it can&apos;t join yet.</li>}
          {results.map((item) => (
            <li key={item.key}><button type="button" className="w-full px-2.5 py-2.5 text-left text-[var(--akv-ink)] hover:bg-[var(--akv-secondary-hover)]" onClick={() => onChange(item)}>{item.name}{item.website && <span className="block text-xs text-[var(--akv-ink-3)]">{item.website}</span>}</button></li>
          ))}
        </ul>
      )}
      {error && <p role="alert" className="akv-hint !text-[var(--akv-danger-ink)]">{error}</p>}
    </div>
  );
}
