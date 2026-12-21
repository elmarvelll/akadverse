import { isAxiosError } from "axios";
import api from "@/lib/http/axios";
import type { DiscoveredInstitution, InstitutionListing, InstitutionUpdate, InstitutionView, UpdatedInstitution } from "./types";

export const INSTITUTIONS_PAGE_SIZE = 25;

export function institutionError(error: unknown) {
  return isAxiosError<{ error?: string }>(error)
    ? error.response?.data?.error || "Request failed. Please try again."
    : "Request failed. Please try again.";
}

export async function fetchInstitutions(view: InstitutionView, query: string, page: number, signal: AbortSignal) {
  const options = { params: { q: query.trim(), page }, signal, timeout: 12000 };
  if (view === "discover") {
    const { data } = await api.get<{ results: DiscoveredInstitution[] }>("/admin/institutions/search", options);
    return { view, results: data.results } as const;
  }
  const { data } = await api.get<InstitutionListing>("/admin/institutions", options);
  return { view, listing: data } as const;
}

export async function approveInstitution(directoryKey: string, defaultDomain: string) {
  await api.post("/admin/institutions", { directoryKey, defaultDomain });
}

export async function updateInstitution(id: string, update: InstitutionUpdate) {
  const { data } = await api.patch<UpdatedInstitution>(`/admin/institutions/${id}`, update);
  return data;
}
