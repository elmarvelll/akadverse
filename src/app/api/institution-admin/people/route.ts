import { NextResponse } from "next/server";
import { runController } from "@/lib/controller-helpers";
import { requireSchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { listPeople } from "@/services/institutions/school-admin/directory.service";
import { listStudentRecords } from "@/services/institutions/school-admin/student-list.service";
import { listStaffRecords } from "@/services/institutions/school-admin/staff-list.service";

// A page of the school's people: ?group=students|staff|lecturers|dapu (accounts), or an uploaded list and those on
// it who haven't signed up: student-list|student-waiting|staff-list|staff-waiting &q=&page=
export async function GET(request: Request) {
  return runController(async () => {
    const admin = await requireSchoolAdmin();
    const params = new URL(request.url).searchParams;
    const group = params.get("group") ?? "";
    const view = { query: params.get("q") ?? "", page: Number(params.get("page")) };
    const list = /^(student|staff)-(list|waiting)$/.exec(group);
    const people = await (list ? (list[1] === "student" ? listStudentRecords : listStaffRecords)(admin, { waiting: list[2] === "waiting", ...view }) : listPeople(admin, { group, ...view }));
    return NextResponse.json(people, { headers: { "Cache-Control": "no-store" } });
  });
}
