import type { AccountTypeRole } from "@/lib/account-domains";

export interface InstitutionChoice { id: string; name: string; country: string }
export interface InstitutionListPage { institutions: InstitutionChoice[]; hasMore: boolean }
export interface InstitutionConfiguration {
  id: string;
  name: string;
  defaultDomain: string;
  roleDomains: Partial<Record<AccountTypeRole, string>>;
  academicAvailable: boolean;
  /** SETUP, STAFF_OPEN or LIVE. Sign-up start checks the stage on the server. */
  stage?: string;
}
export interface AcademicSignupOptions {
  colleges: { id: string; code: string; name: string }[];
  departments: { id: string; collegeId: string; name: string }[];
  programmes: { id: string; departmentId: string; code: string; name: string; levels: number[] }[];
  levels: { value: number; label: string }[];
}
export interface InstitutionSignupOptions extends AcademicSignupOptions {
  studentDomain: string;
  academicAvailable: boolean;
  cacheable: boolean;
}
