// src/services/auth/staff-signup/lecturer-on-list.ts
//
// Who a lecturer is, by their school email, on the staff list their university uploaded. Every step of lecturer sign-up
// looks them up again here, so nothing about them ever comes from the browser.
import { notFound } from "@/lib/service-error";
import { systemAcademicDatabase } from "@/services/e-learning/tenancy/database";
import { createLecturerFromRecord } from "@/services/e-learning/staff/staff-records";

export interface LecturerOnList {
  id: string;
  /** The account that already used this place on the list. */
  userId: string | null;
  firstName: string; lastName: string; otherNames: string | null; staffId: string; department: string;
}

const schoolDb = (institutionId: string) => systemAcademicDatabase(institutionId, "sign-up");

/** The lecturer with this email. A 404 always means "not on the list": the form shows how to contact the school's admin. */
export async function findLecturerOnList(school: { id: string; name: string }, email: string): Promise<LecturerOnList> {
  const row = await schoolDb(school.id).staffRecord.findFirst({ where: { email }, include: { department: { select: { name: true } } } });
  if (!row) throw notFound(`${school.name} hasn't added ${email} to AkadVerse yet. Check that the email is right, or contact your school's admin.`);
  const { id, userId, firstName, lastName, otherNames, staffId, department } = row;
  return { id, userId, firstName, lastName, otherNames, staffId, department: department.name };
}

/** Frees a place on the list, and its staff ID, whose account was deleted since. The old account's academic history stays. */
export async function freeStaffRecord(institutionId: string, record: LecturerOnList) {
  const db = schoolDb(institutionId);
  if (record.userId) await db.facultyProfile.updateMany({ where: { userId: record.userId }, data: { staffId: null } });
  await db.staffRecord.updateMany({ where: { id: record.id, userId: record.userId }, data: { userId: null } });
}

/** Undoes joinStaffRecord for an account this sign-up just made and couldn't finish. */
export async function leaveStaffRecord(institutionId: string, userId: string) {
  const db = schoolDb(institutionId);
  await db.staffRecord.updateMany({ where: { userId }, data: { userId: null } });
  await db.facultyProfile.deleteMany({ where: { userId } });
}

/** The lecturer's profile, with the department and staff ID from the list. */
export const joinStaffRecord = (institutionId: string, recordId: string, userId: string) => createLecturerFromRecord(schoolDb(institutionId), recordId, userId);
