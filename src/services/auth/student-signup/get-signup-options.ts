import { getSignupOptions } from "@/services/e-learning/student-management/signup-academics.service";
import { registrationInstitution } from "@/services/institutions/access";
export async function getStudentSignupOptions(institutionId?: string) {
  const { institution, domain, academicAvailable } = await registrationInstitution(institutionId, "student");
  if (!academicAvailable) return { colleges: [], departments: [], programmes: [], levels: [], studentDomain: domain, academicAvailable: false };
  return { ...(await getSignupOptions(institution.id)), studentDomain: domain, academicAvailable: true };
}
