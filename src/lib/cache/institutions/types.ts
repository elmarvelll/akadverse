export interface InstitutionChoice { id: string; name: string; country: string }
export interface InstitutionListPage { institutions: InstitutionChoice[]; hasMore: boolean }
export interface InstitutionConfiguration {
  id: string;
  name: string;
  defaultDomain: string;
  /** Schools set up earlier may still have one saved for HOD or DAPU; sign-up uses only the first two. */
  roleDomains: Partial<Record<"student" | "faculty" | "hod" | "dapu", string>>;
  academicAvailable: boolean;
  /** SETUP, STAFF_OPEN or LIVE. Sign-up start checks the stage on the server. */
  stage?: string;
  /** Where students who aren't on the school's list can write. */
  supportEmail?: string | null;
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
