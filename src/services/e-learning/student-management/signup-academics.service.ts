// src/services/e-learning/student-management/signup-academics.service.ts
//
// The academic side of sign-up, read from the E-Learning database: what a school offers (getSignupOptions) and the checks
// before a student's code is sent. Who the student is comes from the university's list (student-records.ts), never from
// the browser. Who may sign up at all is decided by the school's stage (policy.ts).

import { badRequest, conflict } from "@/lib/service-error";
import { getCurrentAcademicContext } from "@/services/e-learning/shared/academic-calendar";
import { systemAcademicDatabase } from "@/services/e-learning/tenancy/database";
import { levelOptions, levelsFor, levelsOfProgrammes } from "@/services/e-learning/shared/levels";

// Sign-up runs before the person is a member, so there's no signed-in context. The school is the one the sign-up
// chose, already checked by registrationInstitution() (approved, active, E-Learning on); everything here reads and
// writes through that school's client, so another school's IDs are "not found" (phase 2 step 8).
const schoolDb = (institutionId: string) => systemAcademicDatabase(institutionId, "sign-up");

async function loadSignupOptions(institutionId: string) {
  const db = schoolDb(institutionId);
  const [colleges, departments, programmes] = await Promise.all([
    db.college.findMany({ orderBy: { name: "asc" } }),
    db.department.findMany({ orderBy: { name: "asc" } }),
    db.programme.findMany({ orderBy: { name: "asc" } }),
  ]);

  const okColleges = colleges;
  const collegeIds = new Set(okColleges.map((c) => c.id));
  const okDepartments = departments.filter((d) => collegeIds.has(d.collegeId));
  const departmentIds = new Set(okDepartments.map((d) => d.id));
  const okProgrammes = programmes.filter((p) => departmentIds.has(p.departmentId));

  const cacheable = okColleges.length > 0 && okDepartments.length > 0 && okProgrammes.length > 0;
  return { cacheable, options: {
    colleges: okColleges.map((c) => ({ id: c.id, code: c.code, name: c.name })),
    departments: okDepartments.map((d) => ({ id: d.id, collegeId: d.collegeId, name: d.name })),
    programmes: okProgrammes.map((p) => ({ id: p.id, departmentId: p.departmentId, code: p.code, name: p.name, levels: levelsFor(p.durationYears) })),
    // Every level any programme has; the form narrows it to the chosen programme's own levels.
    levels: levelOptions(levelsOfProgrammes(okProgrammes)),
  } };
}
export async function getSignupOptions(institutionId: string) { return (await loadSignupOptions(institutionId)).options; }
export async function getSignupOptionsSnapshot(institutionId: string) { return loadSignupOptions(institutionId); }

// Matric numbers are unique within a school (phase 2 decision 6); another school may use the same one.
export async function assertMatricAvailable(institutionId: string, matricNumber: string, exceptUserId?: string) {
  const owner = await schoolDb(institutionId).studentProfile.findFirst({ where: { matricNumber } });
  if (owner && owner.userId !== exceptUserId) throw conflict("A student with that matric number is already registered.");
}

// A student profile needs the school's current session. Sign-up checks it before sending a code, so nobody gets to the end
// of the form only to be refused.
export async function requireCurrentSession(institutionId: string) {
  const session = (await getCurrentAcademicContext({ institutionId, db: schoolDb(institutionId) }))?.session;
  if (!session) throw badRequest("Your university hasn't set up its academic session yet, so students can't sign up. Please try again later.");
  return session;
}
