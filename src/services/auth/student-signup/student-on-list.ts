// src/services/auth/student-signup/student-on-list.ts
//
// Who a student is, by their school email, on the list their university uploaded. Every step of student sign-up looks
// them up again here, so nothing about them ever comes from the browser.
import { conflict, notFound } from "@/lib/service-error";
import { systemAcademicDatabase } from "@/services/e-learning/tenancy/database";
import { claimStudentRecord, createProfileFromRecord, currentAcademicYear, hasCurrentSession, levelInYear } from "@/services/e-learning/student-management/student-records";

export interface StudentOnList {
  id: string;
  /** The account that already used this place on the list. */
  userId: string | null;
  firstName: string; lastName: string; otherNames: string | null;
  matricNumber: string | null; regNumber: string | null;
  programme: string; department: string; level: number; admissionYear: number;
}

const schoolDb = (institutionId: string) => systemAcademicDatabase(institutionId, "sign-up");

/** The student with this email. A 404 always means "not on the list": the form shows how to contact the school's admin. */
export async function findStudentOnList(school: { id: string; name: string }, email: string): Promise<StudentOnList> {
  const db = schoolDb(school.id);
  const row = await db.studentRecord.findFirst({ where: { email }, include: { programme: { select: { name: true, durationYears: true, department: { select: { name: true } } } } } });
  if (!row) throw notFound(`${school.name} hasn't added ${email} to AkadVerse yet. Check that the email is right, or contact your school's admin.`);
  const { id, userId, firstName, lastName, otherNames, matricNumber, regNumber, admissionYear, programme } = row;
  return { id, userId, firstName, lastName, otherNames, matricNumber, regNumber, admissionYear, programme: programme.name, department: programme.department.name,
    level: levelInYear(row, programme.durationYears, await currentAcademicYear(db)) };
}

export async function hasStudentProfile(institutionId: string, userId: string) {
  return !!(await schoolDb(institutionId).studentProfile.findUnique({ where: { userId }, select: { userId: true } }));
}

/** Frees a place on the list whose account was deleted since. */
export async function freeStudentRecord(institutionId: string, record: StudentOnList) {
  await schoolDb(institutionId).studentRecord.updateMany({ where: { id: record.id, userId: record.userId }, data: { userId: null } });
}

/**
 * Marks the student as signed up, with their academic profile when the school has E-Learning on and a current session.
 * Without one they still get their account, for Productivity and the Marketplace; ensureStudentProfile() makes the profile
 * when they open E-Learning later.
 */
export async function joinStudentRecord(institutionId: string, recordId: string, userId: string, academicAvailable: boolean) {
  const db = schoolDb(institutionId);
  if (academicAvailable && await hasCurrentSession(db)) await createProfileFromRecord(db, recordId, userId);
  else await claimStudentRecord(db, recordId, userId);
}

export const alreadyRegistered = () => conflict("You're already registered. Please sign in instead.");
