import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { prisma } from "@/lib/database/prisma";
import { getCurrentAcademicContext } from "@/services/e-learning/shared/academic-calendar";
import { PageHeading, panel } from "./PageParts";
import ThemeSettings from "./ThemeSettings";
export default async function AcademicProfilePage() {
  const ctx = await requireAcademicContext(["student","faculty"]);
  const [user, school, current, student, lecturer, record, staff] = await Promise.all([
    prisma.user.findUniqueOrThrow({where:{id:ctx.userId},select:{firstName:true,lastName:true,email:true}}),
    prisma.institution.findUniqueOrThrow({where:{id:ctx.institutionId},select:{name:true}}),
    getCurrentAcademicContext(ctx),
    ctx.role === "student" ? ctx.db.studentProfile.findUnique({where:{userId:ctx.userId},include:{programme:true,admissionSession:true,department:{include:{college:true}}}}) : null,
    ctx.role === "faculty" ? ctx.db.facultyProfile.findUnique({where:{userId:ctx.userId},include:{department:{include:{college:true}}}}) : null,
    ctx.role === "student" ? ctx.db.studentRecord.findUnique({where:{userId:ctx.userId}}) : null,
    ctx.role === "faculty" ? ctx.db.staffRecord.findUnique({where:{userId:ctx.userId}}) : null,
  ]);
  const rows: [string,string|number|null|undefined][] = [["Full name",[user.firstName,record?.otherNames ?? staff?.otherNames,user.lastName].filter(Boolean).join(" ")],["School email",user.email],["Institution",school.name],["Academic role",ctx.role === "student" ? "Student" : "Lecturer"],["College",student?.department.college.name ?? lecturer?.department.college.name],["Department",student?.department.name ?? lecturer?.department.name],...(student ? [["Programme",student.programme?.name],["Level",student.level],["Admission year",record?.admissionYear ?? student.admissionSession?.startYear],["Registration number",record?.regNumber],["Matriculation number",student.matricNumber]] as [string,string|number|null|undefined][] : [["Staff ID",lecturer?.staffId ?? staff?.staffId],["Level adviser",lecturer?.isLevelAdviser ? `${lecturer.levelAdviserOf} Level` : "No"]] as [string,string|number|null|undefined][]),["Academic session",current?.session?.name],["Semester",current?.semester?.name]];
  return <div className="space-y-6"><PageHeading title="Profile" description="Your university-managed academic identity. Contact your institution admin to correct these details."/><section className={panel}><dl className="grid gap-5 sm:grid-cols-2">{rows.map(([label,value])=><div key={label}><dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</dt><dd className="mt-1 break-words text-sm text-gray-900">{value ?? "Not set"}</dd></div>)}</dl></section><section className={panel}><ThemeSettings/></section></div>;
}
