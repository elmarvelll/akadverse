import "@tests/helpers/env";
import { it } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { elearningDb as db } from "@/lib/database/elearning";
import { courseScenario, fixtureSchool } from "@tests/helpers/elearning-fixtures";
import { scopeAcademicDatabase } from "@/services/e-learning/tenancy/database";
import { createProfileFromRecord, currentAcademicYear, shiftFor } from "@/services/e-learning/student-management/student-records";
import { getSignupOptions } from "@/services/e-learning/student-management/signup-academics.service";
import { assignOrChangeLevelAdvisor, unassignLevelAdvisor } from "@/services/e-learning/level-advisory/appointments.service";
// The current session of one school (the fixture school unless given).
async function currentSession(institutionId?: string){const school=institutionId ?? (await fixtureSchool()).id;return await db.academicSession.findFirst({where:{isCurrent:true,institutionId:school}}) ?? db.academicSession.create({data:{institutionId:school,name:`Current-${randomUUID()}`,isCurrent:true}});}
it("400-level onboarding validates and persists the level without inherited registrations",async()=>{
 const institutionId=(await fixtureSchool()).id;
 const college=await db.college.upsert({where:{institutionId_code:{institutionId,code:"CoE"}},update:{},create:{institutionId,code:"CoE",name:"College of Engineering"}});
 const department=await db.department.upsert({where:{institutionId_code:{institutionId,code:"EIENG"}},update:{},create:{code:"EIENG",name:"Electrical and Information Engineering",collegeId:college.id}});
 const programme=await db.programme.upsert({where:{institutionId_code:{institutionId,code:"EEE"}},update:{},create:{code:"EEE",name:"Electrical and Electronics Engineering",departmentId:department.id}});
 await currentSession();const school=scopeAcademicDatabase(institutionId);
 assert.ok((await getSignupOptions(institutionId)).levels.some(l=>l.value===400));
 const tag=randomUUID();const core=new PrismaClient();
 // Sign-up saves the verified membership before the profile (phase 2), so the student is a member here too.
 const member=await core.user.create({data:{id:`signup-${tag}`,email:`signup-${tag}@legacy.example.test`,firstName:"Test",lastName:"Student",role:"student",password:"test-only",
  institutionMembership:{create:{institutionId,requestedRole:"student",emailVerifiedAt:new Date()}}}});
 try {
 const year=await currentAcademicYear(school);
 const record=await school.studentRecord.create({data:{firstName:"Test",lastName:"Student",admissionYear:year,levelShift:shiftFor(400,year,year),programmeId:programme.id,matricNumber:`400-${tag.slice(0,8)}`}});
 const p=await createProfileFromRecord(school,record.id,member.id);
 assert.equal((await db.studentProfile.findUniqueOrThrow({where:{id:p.id}})).level,400);assert.equal(await db.courseRegistration.count({where:{studentUserId:p.userId}}),0);
 } finally {await db.studentRecord.deleteMany({where:{matricNumber:`400-${tag.slice(0,8)}`}});await db.studentProfile.deleteMany({where:{userId:member.id}});await core.user.deleteMany({where:{id:member.id}});await core.$disconnect();}
});
it("unassign checks HOD scope and stale confirmation while preserving lecturer and course roles",async()=>{
 const f=await courseScenario();const faculty=await db.facultyProfile.findUniqueOrThrow({where:{userId:f.lecturerId}});
 const programme=(await db.studentProfile.findUniqueOrThrow({where:{userId:f.studentId}})).programmeId!;const session=await currentSession(f.institutionId);
 const school={institutionId:f.institutionId,db:scopeAcademicDatabase(f.institutionId)};const core=new PrismaClient();
 // The HOD records each change, so like every HOD they are a verified member of the school.
 const hodUser=await core.user.create({data:{id:`hod-${randomUUID()}`,email:`${randomUUID()}@legacy.example.test`,firstName:"Test",lastName:"Hod",role:"faculty",password:"test-only",
  institutionMembership:{create:{institutionId:f.institutionId,requestedRole:"faculty",emailVerifiedAt:new Date()}}}});
 const hod=await db.hodProfile.create({data:{userId:hodUser.id,departmentId:faculty.departmentId}});
 try {
 // The scenario gives its lecturer a verified account in the school (the school's client accepts only members).
 const account=await core.user.findUniqueOrThrow({where:{id:f.lecturerId}});
 const a=await assignOrChangeLevelAdvisor(school,hod,{programmeId:programme,level:400,academicSessionId:session.id,facultyUserId:f.lecturerId});
 assert.equal((await db.facultyProfile.findUniqueOrThrow({where:{userId:f.lecturerId}})).isLevelAdviser,true);
 await assert.rejects(unassignLevelAdvisor(school,{...hod,departmentId:"other-department"},a.assignmentId,f.lecturerId),/department/);
 await assert.rejects(unassignLevelAdvisor(school,hod,a.assignmentId,f.otherLecturerId),/changed/);
 await unassignLevelAdvisor(school,hod,a.assignmentId,f.lecturerId);
 assert.equal(await db.levelAdvisorAssignment.findUnique({where:{id:a.assignmentId}}),null);
 const after=await db.facultyProfile.findUniqueOrThrow({where:{userId:f.lecturerId}});assert.equal(after.isLevelAdviser,false);assert.equal(after.levelAdvisorId,null);
 assert.equal(await db.courseOfferingLecturer.count({where:{courseOfferingId:f.offering.id,facultyUserId:f.lecturerId}}),1);
 const preserved=await core.user.findUniqueOrThrow({where:{id:account.id}});assert.equal(preserved.role,"faculty");assert.equal(preserved.password,account.password);
 } finally {await db.hodProfile.deleteMany({where:{userId:hodUser.id}});await core.user.deleteMany({where:{id:hodUser.id}});await core.$disconnect();}
});
