// Shared pieces for the onboarding browser tests (playwright.onboarding.config.ts).
//
// These specs create their own data, ONLY in the local test databases: the clients below refuse any URL whose database
// isn't akadverse_test* on localhost. Every person and school is fake: names contain the run's tag, and email domains
// end in .test, which can never be a real mailbox. cleanUp(tag) removes what a spec made.
import { createHash, createHmac, randomBytes, randomUUID } from "node:crypto";
import { expect, type Page } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { PrismaClient as ElearningClient, Prisma as ElearningPrisma } from "../../src/generated/prisma-elearning";
import bcrypt from "bcryptjs";
import { prepareAcademicOperations } from "../../tests/helpers/academic-readiness";

function testUrl(name: "E2E_CORE_URL" | "E2E_ELEARNING_URL") {
  const value = process.env[name];
  if (!value) throw new Error(`${name} isn't set: run these specs with playwright.onboarding.config.ts.`);
  const url = new URL(value);
  if (!["127.0.0.1", "localhost"].includes(url.hostname) || !/_test(_elearning)?$/.test(url.pathname.slice(1))) {
    throw new Error("The onboarding specs only run against the local test databases.");
  }
  return value;
}

export const core = new PrismaClient({ datasourceUrl: testUrl("E2E_CORE_URL") });
export const academic = new ElearningClient({ datasourceUrl: testUrl("E2E_ELEARNING_URL") });

export const newTag = () => randomUUID().slice(0, 8);
export const fakeDomain = (label: string, tag: string) => `${label}-${tag}.test`.toLowerCase();
/** A password nobody knows outside this run. */
export const newPassword = () => `E2e-${randomBytes(9).toString("base64url")}`;
export const CODE = "246810";

// Same keyed hash the app uses for sign-up and request codes (src/services/auth/signup-otp/otp.ts), with the
// test server's secret, so a spec can set a known code instead of reading an email.
const hashCode = (code: string, email: string) => createHmac("sha256", process.env.E2E_SECRET!).update(`${email.toLowerCase()}:${code}`).digest("hex");

/** Replaces the code just sent to `email` (a pending sign-up or a university request) with CODE. */
export async function setKnownCode(email: string) {
  const otpHash = hashCode(CODE, email);
  await expect.poll(async () => {
    const [signups, requests] = await Promise.all([
      core.pendingSignup.updateMany({ where: { email: email.toLowerCase() }, data: { otpHash } }),
      // The request's row exists a moment before its code does; a code set too early would be overwritten.
      core.institutionRequest.updateMany({ where: { email: email.toLowerCase(), otpHash: { not: null } }, data: { otpHash } }),
    ]);
    return signups.count + requests.count;
  }).toBeGreaterThan(0);
}

/** Replaces a synthetic admin's emailed link with a known one, without exposing tokens in production UI. */
export async function setKnownAccountLink(email: string) {
  const user = await core.user.findUniqueOrThrow({ where: { email } });
  const row = await core.accountLinkToken.findFirstOrThrow({ where: { userId: user.id, purpose: "set-password", usedAt: null, expiresAt: { gt: new Date() } }, orderBy: { createdAt: "desc" } });
  const token = randomBytes(32).toString("base64url");
  await core.accountLinkToken.update({ where: { id: row.id }, data: { tokenHash: createHash("sha256").update(token).digest("hex") } });
  return `/set-password?token=${encodeURIComponent(token)}`;
}

/** Types CODE into the one-time-code box and submits. */
export async function enterCode(page: Page, button: string | RegExp) {
  await page.locator('input[autocomplete="one-time-code"]').fill(CODE);
  await page.getByRole("button", { name: button }).click();
}

/** Chooses `option` in the shared Dropdown (or AuthSelect) whose button has this id. */
export async function pick(page: Page, id: string, option: string | RegExp) {
  await page.locator(`#${id}`).click();
  await page.getByRole("option", { name: option }).first().click();
}

/** Chooses `option` in the Dropdown labelled `label`. */
export async function pickByLabel(page: Page, label: string | RegExp, option: string | RegExp) {
  await page.getByRole("combobox", { name: label }).first().click();
  await page.getByRole("option", { name: option }).first().click();
}

export async function signIn(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/login"));
}

export async function signOut(page: Page) {
  await page.context().clearCookies();
}

/**
 * Opens the sign-up page with every school listed. The app keeps its list of schools until one changes through the app,
 * so a school a spec adds straight to the database would be missing: a super admin clears that list first.
 */
export async function openSignup(page: Page, tag: string) {
  const admin = await seedUser(tag, "super_admin");
  await signIn(page, admin.email, admin.password);
  const origin = new URL(page.url()).origin;
  expect((await page.request.post("/api/admin/signup-cache", { headers: { origin } })).ok()).toBe(true);
  await signOut(page);
  await page.goto("/signup");
}

type Role = "super_admin" | "institution_admin" | "dapu" | "faculty" | "student";

/** A fake user with a known password; members of a school get a verified membership. */
export async function seedUser(tag: string, role: Role, options: { institutionId?: string; domain?: string; staffStatus?: "PENDING" | "APPROVED" | "REJECTED"; first?: string } = {}) {
  const password = newPassword();
  const first = options.first ?? role.replace("_", " ");
  const email = `${first.replace(/\W+/g, "-").toLowerCase()}-${randomUUID().slice(0, 6)}-${tag}@${options.domain ?? fakeDomain("people", tag)}`;
  const user = await core.user.create({
    data: {
      email, firstName: first, lastName: `Test ${tag}`, password: await bcrypt.hash(password, 10), role,
      ...(options.institutionId ? { institutionMembership: { create: { institutionId: options.institutionId, requestedRole: role, emailVerifiedAt: new Date(), staffStatus: options.staffStatus ?? "APPROVED" } } } : {}),
    },
  });
  return { id: user.id, email, password };
}

/**
 * A school ready for students: LIVE, E-Learning on, one college, department and 4-year programme, the current session
 * and semester, open registration and result windows, a published 100 Level course structure with one course, an
 * approved DAPU, a HOD and a lecturer who teaches the course. Names can be shared between schools (`label`), so test 7
 * can make two schools with the same names.
 */
export async function liveSchool(tag: string, key: string, label = "Unity") {
  const domain = fakeDomain(`uni-${key}`, tag);
  const institution = await core.institution.create({
    data: {
      name: `Test University ${label} ${key} ${tag}`, identityKey: `TEST:e2e-${key}-${tag}`, slug: `test-university-e2e-${key}-${tag}`,
      country: "Nigeria", countryCode: "NG", defaultDomain: domain, discoveredDomains: [], isApproved: true, isActive: true,
      elearningEnabled: true, stage: "LIVE",
    },
  });
  const institutionId = institution.id;
  const db = academic;
  await db.academicWorkspace.create({ data: { institutionId, isReady: true, semesterNames: ["Alpha", "Omega"] } });
  const college = await db.college.create({ data: { institutionId, code: "COE", name: `College of ${label} Engineering` } });
  const department = await db.department.create({ data: { institutionId, code: "EEE", name: `${label} Electrical Engineering`, collegeId: college.id } });
  const programme = await db.programme.create({ data: { institutionId, code: "EEP", name: `${label} Electrical Programme`, departmentId: department.id, durationYears: 4 } });
  const session = await db.academicSession.create({ data: { institutionId, name: "2026/2027", startYear: 2026, endYear: 2027, isCurrent: true } });
  const semester = await db.semester.create({ data: { institutionId, academicSessionId: session.id, name: "Alpha", sequence: 1, startDate: new Date(Date.now() - 30 * 86400000), endDate: new Date(Date.now() + 90 * 86400000), isCurrent: true } });
  for (const type of ["COURSE_REGISTRATION", "COURSE_REGISTRATION_APPROVAL", "RESULT_UPLOAD"] as const) {
    await db.academicTimeFrame.create({ data: { institutionId, type, academicSessionId: session.id, semesterId: semester.id, startDate: new Date(Date.now() - 86400000), endDate: new Date(Date.now() + 30 * 86400000) } });
  }

  const dapu = await seedUser(tag, "dapu", { institutionId, domain, first: "Dapu" });
  await db.dapuProfile.create({ data: { institutionId, userId: dapu.id } });
  const hod = await seedUser(tag, "faculty", { institutionId, domain, first: "Hod" });
  await db.facultyProfile.create({ data: { institutionId, userId: hod.id, departmentId: department.id } });
  await db.hodProfile.create({ data: { institutionId, userId: hod.id, departmentId: department.id } });
  const lecturer = await seedUser(tag, "faculty", { institutionId, domain, first: "Lecturer" });
  await db.facultyProfile.create({ data: { institutionId, userId: lecturer.id, departmentId: department.id } });

  const course = await db.course.create({ data: { institutionId, code: "EEE101", title: `${label} Circuits`, creditUnits: 3, departmentId: department.id } });
  const curriculum = await db.curriculum.create({ data: { institutionId, programmeId: programme.id, academicSessionId: session.id, semesterId: semester.id, name: "100 Level Alpha", status: "PUBLISHED", createdByUserId: dapu.id } });
  await db.curriculumCourse.create({ data: { institutionId, curriculumId: curriculum.id, courseId: course.id, level: 100, creditUnits: 3, courseType: "CORE" } });
  await db.courseAssignment.create({ data: { institutionId, courseId: course.id, facultyUserId: lecturer.id, academicSessionId: session.id, semesterId: semester.id } });

  const assignedCurriculum = await prepareAcademicOperations(academic, institutionId, session.id, dapu.id);
  const allocation = await db.curriculumCourse.findFirstOrThrow({ where: { curriculumId: assignedCurriculum.id, programmeId: programme.id, level: 100, semesterSlot: { name: semester.name } } });
  const offering = await db.courseOffering.create({ data: { institutionId, curriculumCourseId: allocation.id, semesterId: semester.id } });
  await db.courseOfferingLecturer.create({ data: { institutionId, courseOfferingId: offering.id, facultyUserId: lecturer.id, role: "COORDINATOR" } });
  return { institution, institutionId, domain, college, department, programme, session, semester, course, dapu, hod, lecturer };
}

/** A school whose staff sign-up is open: workspace, one college and department, and its institution admin. */
export async function staffOpenSchool(tag: string, key: string) {
  const domain = fakeDomain(`staff-${key}`, tag);
  const institution = await core.institution.create({
    data: {
      name: `Test University Staff ${key} ${tag}`, identityKey: `TEST:e2e-staff-${key}-${tag}`, slug: `test-university-e2e-staff-${key}-${tag}`,
      country: "Nigeria", countryCode: "NG", defaultDomain: domain, discoveredDomains: [], isApproved: true, isActive: true,
      elearningEnabled: true, stage: "STAFF_OPEN",
    },
  });
  const institutionId = institution.id;
  await academic.academicWorkspace.create({ data: { institutionId, isReady: true, semesterNames: ["Alpha", "Omega"] } });
  const college = await academic.college.create({ data: { institutionId, code: "CST", name: `College of Science ${tag}` } });
  const department = await academic.department.create({ data: { institutionId, code: "CIS", name: `Computer Science ${tag}`, collegeId: college.id } });
  const admin = await seedUser(tag, "institution_admin", { institutionId, domain: fakeDomain("admin-mail", tag), first: "Admin" });
  return { institution, institutionId, domain, college, department, admin };
}

/** A student of the school on 100 Level with an approved registration for its course. */
export async function registeredStudent(tag: string, school: Awaited<ReturnType<typeof liveSchool>>, first: string) {
  const student = await seedUser(tag, "student", { institutionId: school.institutionId, domain: school.domain, first });
  await academic.studentProfile.create({ data: { institutionId: school.institutionId, userId: student.id, departmentId: school.department.id, programmeId: school.programme.id, level: 100, matricNumber: `MAT-${first}-${tag}`.toUpperCase(), admissionSessionId: school.session.id } });
  await academic.courseRegistration.create({
    data: { institutionId: school.institutionId, studentUserId: student.id, academicSessionId: school.session.id, semesterId: school.semester.id, status: "APPROVED", submittedAt: new Date(), decidedAt: new Date(), items: { create: [{ institutionId: school.institutionId, courseId: school.course.id }] } },
  });
  return student;
}

/** Makes `userId` a level adviser of 100 Level for the school's current session. */
export async function appointAdviser(school: Awaited<ReturnType<typeof liveSchool>>, userId: string) {
  const assignment = await academic.levelAdvisorAssignment.create({
    data: { institutionId: school.institutionId, programmeId: school.programme.id, level: 100, academicSessionId: school.session.id, facultyUserId: userId, createdByUserId: school.hod.id },
  });
  await academic.facultyProfile.update({ where: { userId }, data: { levelAdvisorId: assignment.id, isLevelAdviser: true, levelAdviserOf: 100 } });
  return assignment;
}

/** Removes everything a spec made under `tag`, in both test databases. */
export async function cleanUp(tag: string) {
  const institutions = await core.institution.findMany({ where: { OR: [{ identityKey: { contains: tag } }, { requests: { some: { email: { contains: tag } } } }] }, select: { id: true } });
  for (const { id: institutionId } of institutions) {
    // testUrl() above restricts this client to throwaway local databases. Suppress
    // history-preservation triggers only inside this cleanup transaction so test
    // fixtures can remove assigned curricula and completed periods as well.
    await academic.$transaction(async tx => {
      await tx.$executeRawUnsafe("SET LOCAL session_replication_role = replica");
      for (const model of ElearningPrisma.dmmf.datamodel.models) {
        const owner = model.fields.find(field => field.name === "institutionId");
        if (!owner) continue;
        const table = (model.dbName ?? model.name).replaceAll('"', '""');
        const column = (owner.dbName ?? owner.name).replaceAll('"', '""');
        await tx.$executeRawUnsafe(`DELETE FROM "${table}" WHERE "${column}" = $1`, institutionId);
      }
    }, { timeout: 30000 });
  }
  const ids = institutions.map((institution) => institution.id);
  await core.institutionRequest.deleteMany({ where: { OR: [{ email: { contains: tag } }, { institutionId: { in: ids } }] } });
  await core.user.deleteMany({ where: { OR: [{ email: { contains: tag } }, { institutionMembership: { institutionId: { in: ids } } }] } });
  await core.pendingSignup.deleteMany({ where: { email: { contains: tag } } });
  await core.institutionRoleDomain.deleteMany({ where: { institutionId: { in: ids } } });
  await core.institution.deleteMany({ where: { id: { in: ids } } });
}
