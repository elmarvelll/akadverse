import { effectiveCreditLimits } from "../academic-policies/policies.service";
import { registrationAttemptHistory } from "../academic-operations/registration-history";
import type { Prisma } from "@/generated/prisma-elearning";
import { operationalWrite } from "../academic-administration/operational-write";
import { assignedCourseFilter } from "../academic-administration/curriculum-resolution";
import { lockAcademicPeriod } from "../academic-administration/periods.service";
import { requireAcademicOperations } from "../academic-administration/readiness";
// src/services/e-learning/course-registration/student-registration.service.ts
//
// Course registration.
//
//   Available -> Selected (FRONTEND STATE ONLY) -> "Register Courses" (ONE request)
//   -> PENDING_LEVEL_ADVISOR -> Level Advisor -> PENDING_HOD -> HOD -> APPROVED
//   (DAPU is NOT in this chain: it only controls the registration period.)
//
// Nothing about selecting or removing a course reaches the server or the database — the browser
// keeps `selectedCourses` in memory and sends the whole selection once, in registerCourses(scope).
// Everything below is derived from the authenticated student's profile and the SERVER clock;
// no id, status or time from the browser is trusted:
//   * every course must be in the PUBLISHED curriculum for the student's programme + level +
//     session + semester (the same list the page shows),
//   * the Course Registration period (DAPU-controlled, startAt/endAt) must be ACTIVE,
//   * credit limits from the programme's AcademicRule are enforced,
//   * one registration per student per session+semester (unique in the database); a REJECTED one
//     may be registered again,
//   * viewing never writes.

import type { AcademicScope } from "@/services/e-learning/tenancy/context";
import { badRequest, conflict, forbidden, notFound } from "@/lib/service-error";
import { getTimeFrame } from "@/services/e-learning/shared/timeframes";
import { notifyUsers } from "@/services/e-learning/shared/identity";
import type { CurrentAcademicContext } from "@/services/e-learning/shared/academic-calendar";
import type { StudentProfile } from "@/generated/prisma-elearning";

type Ctx = { session: { id: string; name?: string } | null; semester: { id: string; name?: string } | null };
type FullCtx = { session: { id: string }; semester: { id: string } };
const hasContext = (c: Ctx | null): c is FullCtx => !!c?.session && !!c.semester;

// Read-only: never creates a row.
export async function findRegistration(scope: AcademicScope, studentUserId: string, academicContext: Ctx | null) {
  if (!hasContext(academicContext)) return null;
  return scope.db.courseRegistration.findUnique({
    where: { studentUserId_academicSessionId_semesterId: { studentUserId, academicSessionId: academicContext.session.id, semesterId: academicContext.semester.id } },
    include: { items: { include: { course: true }, orderBy: { course: { code: "asc" } } } },
  });
}

// Every registration this student has ever made, any session/semester, newest first. Approved ones are
// history that stays available after the period closes, the session changes, or the level changes.
export async function getRegistrationHistory(scope: AcademicScope, studentUserId: string) {
  const rows = await scope.db.courseRegistration.findMany({
    where: { studentUserId },
    include: { academicSession: { select: { name: true } }, semester: { select: { name: true } }, items: { include: { course: true }, orderBy: { course: { code: "asc" } } } },
    orderBy: [{ academicSession: { name: "desc" } }, { semester: { sequence: "desc" } }],
  });
  const attempts = await registrationAttemptHistory(scope, rows.map(row=>row.id));
  return rows.map(row=>({...row, attempts:attempts.get(row.id)??[]}));
}

// The student's real course list: PUBLISHED curriculum for programme + level + session + semester.
async function curriculumCourses(scope: AcademicScope, profile: Pick<StudentProfile, "programmeId" | "level">, ctx: FullCtx) {
  if (!profile.programmeId) return [];
  const rows = await scope.db.curriculumCourse.findMany({
    where: await assignedCourseFilter(scope, ctx.session.id, ctx.semester.id, profile.programmeId, profile.level),
    include: { course: true },
    orderBy: { course: { code: "asc" } },
  });
  return rows.map((row) => ({ ...row.course, creditUnits: row.creditUnits, courseType: row.courseType }));
}

// Courses the student may still add (used by Add/Drop).
export async function getEligibleCourses(scope: AcademicScope, profile: { programmeId: string | null; level: number }, academicContext: Ctx, excludeCourseIds: string[]) {
  if (!hasContext(academicContext)) return [];
  const all = await curriculumCourses(scope, profile, academicContext);
  const skip = new Set(excludeCourseIds);
  return all.filter((c) => !skip.has(c.id));
}

async function creditRule(scope: AcademicScope, profile: Pick<StudentProfile, "programmeId" | "level">, semesterId: string) {
  const [rule, policy] = await Promise.all([
    profile.programmeId ? scope.db.academicRule.findUnique({ where: { programmeId_level_semesterId: { programmeId: profile.programmeId, level: profile.level, semesterId } } }) : null,
    scope.db.academicPolicy.findUnique({ where: { institutionId: scope.institutionId } }),
  ]);
  return effectiveCreditLimits(rule,policy);
}

// Everything the registration page needs, in one server call. `state` drives what the UI may show.
// `courses` is the full applicable list; what is "selected" lives only in the browser.
export async function getRegistrationView(scope: AcademicScope, profile: StudentProfile, academicContext: CurrentAcademicContext | null) {
  if (!hasContext(academicContext) || !profile.programmeId) return { state: "NO_CONTEXT" as const };

  const [period, registration, courses, rule] = await Promise.all([
    getTimeFrame(scope, "COURSE_REGISTRATION", academicContext.session.id, academicContext.semester.id),
    findRegistration(scope, profile.userId, academicContext),
    curriculumCourses(scope, profile, academicContext),
    creditRule(scope, profile, academicContext.semester.id),
  ]);
  const byId = new Map(courses.map((c) => [c.id, c]));
  const registered = (registration?.items ?? []).map((i) => ({
    courseId: i.courseId,
    code: i.course.code,
    title: i.course.title,
    creditUnits: byId.get(i.courseId)?.creditUnits ?? i.course.creditUnits,
    courseType: byId.get(i.courseId)?.courseType ?? null,
  }));
  return {
    state: courses.length === 0 && registered.length === 0 ? ("NO_CURRICULUM" as const) : ("READY" as const),
    period: { phase: period.phase, startAt: period.startAt, endAt: period.endAt },
    registration: registration ? { id: registration.id, status: registration.status, submittedAt: registration.submittedAt, decidedAt: registration.decidedAt, decisionNote: registration.decisionNote } : null,
    courses: courses.map((c) => ({ id: c.id, code: c.code, title: c.title, creditUnits: c.creditUnits, courseType: c.courseType })),
    registered,
    units: { min: rule?.minCreditUnits ?? null, max: rule?.maxCreditUnits ?? null },
  };
}

async function assertPeriodActive(scope: AcademicScope, type: "COURSE_REGISTRATION" | "CHANGE_OF_COURSE", ctx: FullCtx) {
  await requireAcademicOperations(scope);
  const t = await getTimeFrame(scope, type, ctx.session.id, ctx.semester.id);
  if (t.phase === "ACTIVE") return;
  const what = type === "COURSE_REGISTRATION" ? "Course registration" : "The change-of-course window";
  throw forbidden(t.phase === "UPCOMING" ? `${what} hasn't opened yet.` : t.phase === "ENDED" ? `${what} is closed.` : `${what} is not currently available.`);
}

// "Register Courses": the ONE request that persists a registration. It takes the student's whole
// selection, validates it, and creates the registration + its items atomically as
// PENDING_LEVEL_ADVISOR, then notifies the level's advisers. A level with no adviser goes straight to the HOD
// (PENDING_HOD, marked noLevelAdviser).
export async function registerCourses(scope: AcademicScope, profile: StudentProfile, academicContext: CurrentAcademicContext | null, courseIds: string[]) {
  if (!hasContext(academicContext)) throw badRequest("Your academic information is not available yet.");
  if (!profile.programmeId) throw badRequest("Your programme isn't set on your academic profile.");
  await assertPeriodActive(scope, "COURSE_REGISTRATION", academicContext);

  const ids = [...new Set(courseIds.map(String))];
  if (ids.length === 0) throw badRequest("Select at least one course before registering.");

  const existing = await findRegistration(scope, profile.userId, academicContext);
  if (existing && existing.status !== "REJECTED") throw forbidden("You have already registered for this semester.");

  // Every course must be in THIS student's published curriculum — an id from the browser proves nothing.
  const eligible = await curriculumCourses(scope, profile, academicContext);
  const byId = new Map(eligible.map((c) => [c.id, c]));
  if (ids.some((id) => !byId.has(id))) throw forbidden("One or more selected courses aren't part of your published course structure.");

  const total = ids.reduce((n, id) => n + byId.get(id)!.creditUnits, 0);
  const rule = await creditRule(scope, profile, academicContext.semester.id);
  if (rule && total > rule.maxCreditUnits) throw badRequest(`Credit limit exceeded: ${total} of a maximum ${rule.maxCreditUnits} units.`);
  if (rule && total < rule.minCreditUnits) throw badRequest(`You've selected ${total} units; the minimum is ${rule.minCreditUnits}.`);

  // Several advisers may share a level (roles plan, phase 6). With none, the registration goes straight to the HOD.
  const advisers = await scope.db.levelAdvisorAssignment.findMany({
    where: { programmeId: profile.programmeId, level: profile.level, academicSessionId: academicContext.session.id },
    select: { facultyUserId: true },
  });
  const noLevelAdviser = advisers.length === 0;
  const status = noLevelAdviser ? "PENDING_HOD" : "PENDING_LEVEL_ADVISOR";
  const fresh = { status, submittedAt: new Date(), decidedAt: null, decisionNote: null, adviserDecidedByUserId: null, adviserDecidedAt: null, adviserNote: null, hodDecidedByUserId: null, noLevelAdviser } as const;

  try {
    await scope.db.$transaction(async (tx) => {
      await lockAcademicPeriod(tx, scope.institutionId);
      await requireAcademicOperations({ ...scope, db: tx });
      if ((await getTimeFrame({db:tx}, "COURSE_REGISTRATION", academicContext.session.id, academicContext.semester.id)).phase !== "ACTIVE") throw forbidden("Course registration is closed.");
      if (existing) {
        const previous = await tx.courseRegistration.findUniqueOrThrow({where:{id:existing.id},include:{items:{include:{course:true}}}});
        // Registering again after a rejection: same record, new items, back to the start of the chain.
        const { count } = await tx.courseRegistration.updateMany({
          where: { id: existing.id, status: "REJECTED" },
          data: fresh,
        });
        if (count !== 1) throw conflict("Your registration just changed — refresh and try again.");
        await tx.courseRegistrationItem.deleteMany({ where: { courseRegistrationId: existing.id } });
        await tx.courseRegistrationItem.createMany({ data: ids.map((courseId) => ({ courseRegistrationId: existing.id, courseId })) });
        const after = await tx.courseRegistration.findUniqueOrThrow({where:{id:existing.id},include:{items:{include:{course:true}}}});
        await tx.academicOperationChange.create({data:{academicSessionId:academicContext.session.id,semesterId:academicContext.semester.id,kind:"APPLICATION",entityKey:existing.id,action:"RESUBMISSION",reason:"Student resubmitted a rejected registration; the previous courses and decisions are preserved.",actorUserId:profile.userId,before:JSON.parse(JSON.stringify(previous)) as Prisma.InputJsonValue,after:JSON.parse(JSON.stringify(after)) as Prisma.InputJsonValue}});
      } else {
        await tx.courseRegistration.create({
          data: {
            studentUserId: profile.userId,
            academicSessionId: academicContext.session.id,
            semesterId: academicContext.semester.id,
            status,
            submittedAt: new Date(),
            noLevelAdviser,
            items: { create: ids.map((courseId) => ({ courseId })) },
          },
        });
      }
    });
  } catch (e) {
    // The database is the last line of defence against a double submit (unique student+session+semester).
    if ((e as { code?: string }).code === "P2002") throw conflict("You have already registered for this semester.");
    throw e;
  }

  const summary = `A ${profile.level} Level student registered ${ids.length} course${ids.length === 1 ? "" : "s"} (${total} units)`;
  if (noLevelAdviser) {
    const programme = await scope.db.programme.findUnique({ where: { id: profile.programmeId }, select: { departmentId: true } });
    const hod = programme ? await scope.db.hodProfile.findUnique({ where: { departmentId: programme.departmentId }, select: { userId: true } }) : null;
    if (hod) {
      await notifyUsers([hod.userId], {
        type: "REGISTRATION_SUBMITTED",
        title: "Course registration with no level adviser",
        message: `${summary}. ${profile.level} Level has no level adviser, so it came straight to you.`,
        link: "/hod/e-learning/approvals/course-registration",
      });
    }
  } else {
    await notifyUsers(advisers.map((a) => a.facultyUserId), {
      type: "REGISTRATION_SUBMITTED",
      title: "Course registration awaiting your review",
      message: `${summary} and needs a level adviser's review.`,
      link: "/faculty/e-learning/level-adviser/approvals",
    });
  }
  return { courses: ids.length, units: total };
}

// ---------------------------------------------------------------------------
// Add/Drop (a separate feature): only for an already APPROVED registration, inside the DAPU
// change-of-course window. Not part of Register Courses.
// ---------------------------------------------------------------------------
export async function addCourse(scope: AcademicScope, profile: StudentProfile, academicContext: CurrentAcademicContext | null, courseId: string) {
  if (!hasContext(academicContext)) throw badRequest("No current academic session/semester is set.");
  const reg = await findRegistration(scope, profile.userId, academicContext);
  if (!reg || reg.status !== "APPROVED") throw forbidden("Add/Drop is only available once your registration has been approved.");
  await assertPeriodActive(scope, "CHANGE_OF_COURSE", academicContext);
  const course = (await curriculumCourses(scope, profile, academicContext)).find((c) => c.id === courseId);
  if (!course) throw forbidden("That course isn't part of your published course structure.");
  if (reg.items.some((i) => i.courseId === courseId)) throw conflict("That course is already on your registration.");
  await operationalWrite(scope, academicContext.session.id, academicContext.semester.id, async tx => { if((await getTimeFrame({db:tx}, "CHANGE_OF_COURSE", academicContext.session.id, academicContext.semester.id)).phase!=="ACTIVE") throw forbidden("The change-of-course window is closed."); return tx.courseRegistrationItem.create({ data: { courseRegistrationId: reg.id, courseId } }); });
}

export async function removeCourse(scope: AcademicScope, studentUserId: string, academicContext: CurrentAcademicContext | null, itemId: string) {
  if (!hasContext(academicContext)) throw badRequest("No current academic session/semester is set.");
  const reg = await findRegistration(scope, studentUserId, academicContext);
  if (!reg || reg.status !== "APPROVED") throw forbidden("Add/Drop is only available once your registration has been approved.");
  await assertPeriodActive(scope, "CHANGE_OF_COURSE", academicContext);
  // The item must belong to THIS student's registration — the id alone isn't trusted.
  if (!reg.items.some((i) => i.id === itemId)) throw notFound("That course isn't on your registration.");
  await operationalWrite(scope, academicContext.session.id, academicContext.semester.id, async tx => { if((await getTimeFrame({db:tx}, "CHANGE_OF_COURSE", academicContext.session.id, academicContext.semester.id)).phase!=="ACTIVE") throw forbidden("The change-of-course window is closed."); return tx.courseRegistrationItem.delete({ where: { id: itemId } }); });
}
