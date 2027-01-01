"use client";
import { isAxiosError } from "axios";
import api from "@/lib/http/axios";
import { BrowserCache } from "../browser-cache";
import type { InstitutionConfiguration, InstitutionSignupOptions } from "./types";

const TTL_MS = 30 * 60 * 1000;
// Share in-flight requests, but reload settings on each selection/refresh.
const configurations = new BrowserCache<InstitutionConfiguration>(0);
const academicOptions = new BrowserCache<InstitutionSignupOptions>(TTL_MS);

export function clearInstitutionBrowserCache(id: string) { configurations.clear(id); academicOptions.clear(id); }
export function peekInstitutionConfiguration(id: string) { return configurations.peek(id); }
export function getInstitutionConfiguration(id: string) {
  return configurations.load(id, async () => {
    const { data } = await api.get<InstitutionConfiguration>("/signup/institutions", { params: { id }, timeout: 10000 });
    if (data.id !== id || typeof data.defaultDomain !== "string" || typeof data.academicAvailable !== "boolean" || !data.roleDomains || typeof data.roleDomains !== "object") throw new Error("Invalid institution configuration.");
    return data;
  });
}
export function peekInstitutionSignupOptions(id: string) { return academicOptions.peek(id); }
export function getInstitutionSignupOptions(id: string) {
  return academicOptions.load(id, async () => {
    const { data } = await api.get<InstitutionSignupOptions>("/signup/student/options", { params: { institutionId: id }, timeout: 10000 });
    if (![data.colleges, data.departments, data.programmes, data.levels].every(Array.isArray) || typeof data.studentDomain !== "string" || typeof data.academicAvailable !== "boolean" || typeof data.cacheable !== "boolean") throw new Error("Invalid signup options.");
    return data;
  }, data => data.cacheable);
}
/** Clear potentially stale display choices; never treat a cached result as permission. */
export function clearRejectedSignupCache(error: unknown, id: string) {
  if (isAxiosError(error) && [400, 403].includes(error.response?.status ?? 0)) clearInstitutionBrowserCache(id);
}
