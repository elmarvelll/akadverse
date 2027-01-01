import { badGateway, badRequest } from "@/lib/service-error";
import { identityKey, normalizeDomain } from "@/services/institutions/policy";

export const DIRECTORY_URL = "https://raw.githubusercontent.com/Hipo/university-domains-list/master/world_universities_and_domains.json";
export interface DirectoryInstitution { key: string; name: string; country: string; countryCode: string; domains: string[]; websites: string[] }

export function safeWebsite(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 500) return null;
  try {
    const url = new URL(value);
    if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) return null;
    normalizeDomain(url.hostname);
    return url.href;
  } catch { return null; }
}

export function parseDirectory(value: unknown): DirectoryInstitution[] {
  if (!Array.isArray(value)) throw badGateway("University directory returned invalid data.");
  const unique = new Map<string, DirectoryInstitution>();
  for (const raw of value) {
    if (!raw || typeof raw !== "object") continue;
    const r = raw as Record<string, unknown>;
    if (typeof r.name !== "string" || !r.name.trim() || r.name.length > 200 || typeof r.country !== "string" || r.country.length > 100 || typeof r.alpha_two_code !== "string" || !/^[A-Z]{2}$/i.test(r.alpha_two_code)) continue;
    const domains = Array.isArray(r.domains) ? r.domains.flatMap(d => { try { return [normalizeDomain(d)]; } catch { return []; } }) : [];
    const websites = Array.isArray(r.web_pages) ? r.web_pages.map(safeWebsite).filter((s): s is string => !!s) : [];
    const name = r.name.trim().replace(/\s+/g, " ");
    const key = identityKey(name, r.alpha_two_code);
    const previous = unique.get(key);
    unique.set(key, { key, name, country: r.country, countryCode: r.alpha_two_code.toUpperCase(), domains: [...new Set([...(previous?.domains ?? []), ...domains])], websites: [...new Set([...(previous?.websites ?? []), ...websites])] });
  }
  return [...unique.values()];
}

// Cache only public directory data. Never store memberships or academic data here.
let cached: { expires: number; rows: DirectoryInstitution[] } | undefined;
let pending: Promise<DirectoryInstitution[]> | undefined;
export async function directoryDataset(): Promise<DirectoryInstitution[]> {
  if (cached && cached.expires > Date.now()) return cached.rows;
  if (pending) return pending;
  pending = (async () => {
    try {
      const response = await fetch(DIRECTORY_URL, { signal: AbortSignal.timeout(8000), cache: "no-store" });
      if (!response.ok) throw new Error("Directory response failed");
      const body = await response.text();
      if (body.length > 8_000_000) throw new Error("Directory too large");
      const rows = parseDirectory(JSON.parse(body));
      if (!rows.length) throw new Error("Empty directory");
      cached = { rows, expires: Date.now() + 24 * 60 * 60 * 1000 };
      return rows;
    } catch { throw badGateway("University directory unavailable. Please try again later."); }
    finally { pending = undefined; }
  })();
  return pending;
}

export const DIRECTORY_PAGE_SIZE = 12;

// One page of a country's directory, A–Z. An empty query browses every institution; otherwise names containing it.
export async function browseDirectory(query: string, page = 1, countryCode = "NG") {
  const q = query.trim();
  if (q.length > 100 || /[\x00-\x1f]/.test(q) || !/^[A-Z]{2}$/.test(countryCode)) throw badRequest("Enter at most 100 characters and a valid country code.");
  if (!Number.isSafeInteger(page) || page < 1 || page > 10000) throw badRequest("Invalid page.");
  const needle = q.toLowerCase();
  const matches = (await directoryDataset())
    .filter(r => r.countryCode === countryCode && r.name.toLowerCase().includes(needle))
    .sort((a, b) => a.name.localeCompare(b.name));
  const start = (page - 1) * DIRECTORY_PAGE_SIZE;
  return { results: matches.slice(start, start + DIRECTORY_PAGE_SIZE), total: matches.length, page, pageSize: DIRECTORY_PAGE_SIZE };
}
