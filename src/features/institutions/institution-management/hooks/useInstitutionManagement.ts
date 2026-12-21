import { useEffect, useRef, useState } from "react";
import { fetchInstitutions, institutionError } from "../api";
import type { InstitutionStats, InstitutionView } from "../types";

type Response = Awaited<ReturnType<typeof fetchInstitutions>>;
type RequestState = { key: string; data?: Response; error?: string };

export function useInstitutionManagement() {
  const [view, setView] = useState<InstitutionView>("approved");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [response, setResponse] = useState<RequestState | null>(null);
  const [stats, setStats] = useState<InstitutionStats | null>(null);
  const [busy, setBusy] = useState(false);
  const mutationInProgress = useRef(false);
  const [mutationError, setMutationError] = useState("");
  const [notice, setNotice] = useState("");
  const key = JSON.stringify([view, query.trim(), page, revision]);
  const canFetch = view === "approved" || query.trim().length >= 2;

  useEffect(() => {
    if (!canFetch) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const data = await fetchInstitutions(view, query, page, controller.signal);
        if (controller.signal.aborted) return;
        setResponse({ key, data });
        if (data.view === "approved") setStats(data.listing.stats);
      } catch (error) {
        if (!controller.signal.aborted) setResponse({ key, error: institutionError(error) });
      }
    }, 350);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [canFetch, key, page, query, view]);

  function clearMessages() { setMutationError(""); setNotice(""); }
  function changeView(next: InstitutionView) {
    setView(next); setQuery(""); setPage(1); clearMessages();
  }
  function search(next: string) { setQuery(next); setPage(1); clearMessages(); }
  function refresh() { setRevision(value => value + 1); }
  async function mutate<T>(work: () => Promise<T>, success: string): Promise<{ value: T } | null> {
    if (mutationInProgress.current) return null;
    mutationInProgress.current = true;
    setBusy(true); clearMessages();
    try {
      const value = await work();
      setNotice(success); refresh();
      return { value };
    } catch (error) {
      setMutationError(institutionError(error));
      return null;
    } finally {
      mutationInProgress.current = false;
      setBusy(false);
    }
  }

  const current = response?.key === key ? response : null;
  return {
    view, query, page, stats, busy, notice, mutationError,
    loading: canFetch && !current,
    requestError: canFetch ? current?.error : undefined,
    listing: current?.data?.view === "approved" ? current.data.listing : null,
    results: canFetch && current?.data?.view === "discover" ? current.data.results : [],
    changeView, search, setPage, refresh, mutate, clearMessages,
  };
}
