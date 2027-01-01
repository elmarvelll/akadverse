import "./env";
import { institutionDay } from "../../src/features/e-learning/shared/academic-operations/institution-day";
import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { courseScenario } from "./elearning-fixtures";
import { createTestInstitution } from "./institution-fixtures";
import { prepareAcademicOperations } from "./academic-readiness";
import { prisma } from "../../src/lib/database/prisma";
import { elearningDb } from "../../src/lib/database/elearning";
import { scopeAcademicDatabase } from "../../src/services/e-learning/tenancy/database";
import { getStudentEligibleCourses } from "../../src/services/e-learning/courses/eligible-courses.service";
import { getCurrentAcademicContext } from "../../src/services/e-learning/shared/academic-calendar";
import { saveAcademicAnnouncement } from "../../src/services/e-learning/academic-operations/announcements";
export async function seedAcademicOperationsBrowser(){
 const f=await courseScenario({school:await createTestInstitution(randomUUID(),"academic-browser",{elearningEnabled:true})});
 const db=scopeAcademicDatabase(f.institutionId);
 await db.academicSession.update({where:{id:f.ctx.session!.id},data:{startDate:new Date("2026-01-01Z"),endDate:new Date("2027-12-31Z")}});
 await db.semester.update({where:{id:f.ctx.semester!.id},data:{startDate:new Date("2026-12-01Z"),endDate:new Date("2027-07-01Z")}});
 await prepareAcademicOperations(elearningDb,f.institutionId,f.ctx.session!.id,f.lecturerId);
 const studentId=await f.makeStudent(null);
 const student={db,institutionId:f.institutionId,userId:studentId,role:"student" as const};
 const current=(await getCurrentAcademicContext(student))!;
 const learning=(await getStudentEligibleCourses(student,studentId,current))[0];
 const offering=await db.courseOffering.create({data:{curriculumCourseId:learning.allocationId,semesterId:current.semester!.id,lecturers:{create:{facultyUserId:f.lecturerId,role:"COORDINATOR"}}}});
 await saveAcademicAnnouncement({...student,userId:f.lecturerId,role:"faculty"},{sessionId:current.session!.id,semesterId:current.semester!.id,title:"Welcome to your semester",body:"Your learning materials are available before course registration approval.",audience:"STUDENT",publish:true,reason:"Browser fixture",targeting:{allocationIds:[learning.allocationId]}});
 await saveAcademicAnnouncement({...student,userId:f.lecturerId,role:"dapu"},{sessionId:current.session!.id,semesterId:current.semester!.id,title:"Staff timetable update",body:"Please review your teaching schedule.",audience:"FACULTY",publish:true,reason:"Browser fixture",targeting:{}});
 await db.academicTimeFrame.create({data:{type:"COURSE_REGISTRATION",academicSessionId:current.session!.id,semesterId:current.semester!.id,startDate:new Date(Date.now()+3600000),endDate:new Date(Date.now()+7200000),audience:"STUDENT"}});
 const version=await db.timetableVersion.create({data:{academicSessionId:current.session!.id,semesterId:current.semester!.id,kind:"LECTURE",version:1,status:"PUBLISHED",idempotencyKey:randomUUID(),sourceFileHash:"browser-fixture",createdByUserId:f.lecturerId}});
 await db.timetableEntry.create({data:{versionId:version.id,academicSessionId:current.session!.id,semesterId:current.semester!.id,courseId:learning.id,dayOfWeek:institutionDay(new Date(),"UTC").weekday,startTime:"09:00",endTime:"10:00",venue:"Teaching Room A",isApproved:true,audiences:{create:{curriculumCourseId:learning.allocationId}}}});
 const password="AcademicBrowserTest!2027";
 await prisma.user.updateMany({where:{id:{in:[studentId,f.lecturerId]}},data:{password:await bcrypt.hash(password,10)}});
 const studentUser=await prisma.user.findUniqueOrThrow({where:{id:studentId}}),lecturerUser=await prisma.user.findUniqueOrThrow({where:{id:f.lecturerId}});
 return {student:{email:studentUser.email,password},lecturer:{email:lecturerUser.email,password},courseCode:learning.code,offeringId:offering.id,studentId,institutionId:f.institutionId};
}
export async function disconnectAcademicBrowserDatabases(){await Promise.all([prisma.$disconnect(),elearningDb.$disconnect()]);}
