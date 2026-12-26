import type { InstitutionRole } from "@/services/institutions/policy";
import type { DirectoryInstitution } from "@/services/institutions/directory";

export type InstitutionView = "approved" | "discover";
export type InstitutionStats = { total: number; active: number; suspended: number; domains: number };
export type ManagedInstitution = {
  id: string;
  name: string;
  country: string;
  website: string | null;
  defaultDomain: string;
  approvedAt: string | null;
  isActive: boolean;
  elearningEnabled: boolean;
  productivityEnabled: boolean;
  marketplaceEnabled: boolean;
  stage: "SETUP" | "STAFF_OPEN" | "LIVE";
  roleDomains: { role: string; customDomain: string }[];
  _count: { memberships: number };
};
export type InstitutionListing = {
  institutions: ManagedInstitution[];
  filteredTotal: number;
  pageSize: number;
  stats: InstitutionStats;
};
export type DiscoveredInstitution = DirectoryInstitution & { alreadyApproved: boolean };
export type DirectoryPage = { results: DiscoveredInstitution[]; total: number; pageSize: number };
export type InstitutionUpdate =
  | { action: "details"; name: string; defaultDomain: string; website: string | null }
  | { action: "domain"; role: InstitutionRole; customDomain: string | null }
  | { action: "status"; isActive: boolean }
  | { action: "modules"; elearningEnabled?: boolean; productivityEnabled?: boolean; marketplaceEnabled?: boolean };
export type UpdatedInstitution = Omit<ManagedInstitution, "_count">;
