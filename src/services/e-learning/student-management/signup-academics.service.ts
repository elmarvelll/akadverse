// src/services/e-learning/student-management/signup-academics.service.ts
//
// The academic side of student sign-up, read from the E-Learning database:
//   - getSignupOptions()        what the College / Department / Programme / Level dropdowns offer
//   - resolveAcademicSelection() re-validates a submitted selection against the database
//   - createStudentProfile()    writes the StudentProfile (Student.userId = the Main DB User.id)
//
// Every college, department and programme the school set up is offered (roles plan, phase 7, replacing the old
// fixed testing list). A programme's levels come from how many years it takes. IDs are always looked up from the
// database, never trusted from the browser. Who may sign up at all is decided by the school's stage (policy.ts).

import { badRequest, conflict } from "@/lib/service-error";
import { getCurrentAcademicContext } from "@/services/e-learning/shared/academic-calendar";
import { systemAcademicDatabase } from "@/services/e-learning/tenancy/database";
import { assertProgrammeLevel, levelOptions, levelsFor, levelsOfProgrammes } from "@/services/e-learning/shared/levels";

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


export interface AcademicSelection {
  collegeId: string;
  departmentId: string;
  programmeId: string;
  level: number;
}

// Every id comes from the browser, so each link of College -> Department -> Programme is re-checked against the
// database, and the level must be one the programme has.
export async function resolveAcademicSelection(institutionId: string, sel: AcademicSelection) {
  const db = schoolDb(institutionId);
  const [college, department, programme] = await Promise.all([
    db.college.findUnique({ where: { id: String(sel.collegeId) } }),
    db.department.findUnique({ where: { id: String(sel.departmentId) } }),
    db.programme.findUnique({ where: { id: String(sel.programmeId) } }),
  ]);
  if (!college || !department || !programme) throw badRequest("Choose a valid college, department and programme.");
  if (department.collegeId !== college.id) throw badRequest("That department doesn't belong to the selected college.");
  if (programme.departmentId !== department.id) throw badRequest("That programme doesn't belong to the selected department.");
  assertProgrammeLevel(programme, Number(sel.level));
  return { college, department, programme, level: sel.level };
}

// Faculty and HOD sign-up choose only a College and a Department (no programme/level). Same rules: ids are re-checked
// against the database, and the department must belong to the college.
export async function resolveDepartmentSelection(institutionId: string, sel: { collegeId: string; departmentId: string }) {
  const db = schoolDb(institutionId);
  const [college, department] = await Promise.all([
    db.college.findUnique({ where: { id: String(sel.collegeId) } }),
    db.department.findUnique({ where: { id: String(sel.departmentId) } }),
  ]);
  // Another school's college or department isn't found here.
  if (!college || !department) throw badRequest("Choose a valid college and department.");
  if (department.collegeId !== college.id) throw badRequest("That department doesn't belong to the selected college.");
  return { college, department };
}

// The student's matric number is optional in the schema (existing rows have none) and has no format the schema
// enforces, so no format is invented here — only that it is non-empty, a sensible length and made of safe characters.
export function normalizeMatricNumber(raw: string): string {
  const matric = String(raw ?? "").trim().toUpperCase();
  if (!matric) throw badRequest("Enter your matric number.");
  if (matric.length > 30 || !/^[A-Z0-9][A-Z0-9/._-]*$/.test(matric)) throw badRequest("That matric number contains characters that aren't allowed.");
  return matric;
}

// Matric numbers are unique within a school (phase 2 decision 6); another school may use the same one.
export async function assertMatricAvailable(institutionId: string, matricNumber: string, exceptUserId?: string) {
  const owner = await schoolDb(institutionId).studentProfile.findFirst({ where: { matricNumber } });
  if (owner && owner.userId !== exceptUserId) throw conflict("A student with that matric number is already registered.");
}

// Creates the E-Learning student profile for a Main DB user. `userId` IS the bridge: StudentProfile.userId = User.id
// (no second user is ever created). admissionSessionId is required by the schema; the only session that exists is
// the current one (the manually created student uses it too), so that is what is recorded.
export async function createStudentProfile(institutionId: string, userId: string, sel: AcademicSelection, matricNumber: string) {
  const { department, programme, level } = await resolveAcademicSelection(institutionId, sel);
  const db = schoolDb(institutionId);
  const session = (await getCurrentAcademicContext({ institutionId, db }))?.session;
  if (!session) throw badRequest("The academic session isn't set up yet. Please try again later.");
  try {
    return await db.studentProfile.create({
      data: { userId, departmentId: department.id, programmeId: programme.id, level, matricNumber, admissionSessionId: session.id },
    });
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") throw conflict("A student profile already exists for this account or matric number.");
    throw e;
  }
}
