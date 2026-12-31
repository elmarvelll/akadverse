"use client";
// Everything the university has about one student, their course registrations, and what they did and when.
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import { BookOpenCheck, UserX } from "lucide-react";
import api from "@/lib/http/axios";
import { LoadingRegion } from "@/components/skeletons";
import type { StudentDetails } from "@/services/institutions/school-admin/student-details.service";
import { PAGE_HREF } from "./pages";
import { StudentDetailsBones, STUDENT_ACTIVITY } from "./PersonBones";
import { Activity, Details, day, moment } from "./PersonParts";
import DeletePerson from "./DeletePerson";
import { BackLink, Card, Empty, LoadFailed, Page, Pill, loadFailed, primaryButton, secondaryButton } from "./ui";

const REGISTRATION: Record<string, { label: string; color: "orange" | "green" | "grey" }> = {
  APPROVED: { label: "Approved", color: "green" }, REJECTED: { label: "Rejected", color: "grey" },
  PENDING_LEVEL_ADVISOR: { label: "Waiting for the level adviser", color: "orange" }, PENDING_HOD: { label: "Waiting for the HOD", color: "orange" },
};
export default function StudentDetailsSection({ id }: { id: string }) {
  const router = useRouter();
  const [attempt, setAttempt] = useState(0);
  const [student, setStudent] = useState<StudentDetails | null>(null);
  const [failed, setFailed] = useState<"gone" | "error" | null>(null);
  const [deleting, setDeleting] = useState(false);
  useEffect(() => {
    let left = false;
    api.get<StudentDetails>(`/institution-admin/students/${id}`)
      .then(({ data }) => { if (left) return; setStudent(data); setFailed(null); })
      .catch((err) => { if (left) return; if (isAxiosError(err) && err.response?.status === 404) { setFailed("gone"); return; } setFailed("error"); loadFailed("this student", err); });
    return () => { left = true; };
  }, [id, attempt]);

  const back = <BackLink href={PAGE_HREF.students}>All students</BackLink>;
  if (failed && !student) return (
    <>{back}<Card id="student" title="Student">{failed === "gone" ? <Empty icon={UserX} title="This student isn't on your list">They may have been deleted.</Empty> : <LoadFailed onRetry={() => { setFailed(null); setAttempt(attempt + 1); }} />}</Card></>
  );
  if (!student) return <LoadingRegion label="Loading student"><StudentDetailsBones /></LoadingRegion>;

  const { account } = student;
  const person = { id, name: student.name, joinedAt: account?.joinedAt ?? null };
  return (
    <>
      {back}
      <Page title={student.name} description={student.email ?? "No school email yet"}
        side={(
          <div className="flex shrink-0 gap-2.5">
            <button type="button" className={secondaryButton} onClick={() => setDeleting(true)}>Delete</button>
            <Link href={`${PAGE_HREF.students}/${id}/edit`} className={primaryButton}>Edit</Link>
          </div>
        )}>
        <Card id="details" title="Details" side={<Pill color={account ? account.closed ? "grey" : "green" : "orange"}>{account ? account.closed ? "Account closed" : "Signed up" : "Not signed up"}</Pill>}>
          <Details rows={[
            ["First name", student.firstName], ["Last name", student.lastName], ["Other names", student.otherNames],
            ["School email", student.email], ["Matric no", student.matricNumber], ["Reg no", student.regNumber],
            ["College", student.college], ["Department", student.department], ["Programme", student.programme],
            ["Level", `${student.level} Level`], ["Year of admission", student.admissionYear], ["Added to the list", day(student.addedAt)],
            ...(account ? [["Signed up", day(account.joinedAt)], ["Last sign-in", account.lastSignIn ? moment(account.lastSignIn.at) : "None recorded yet"]] as [string, ReactNode][] : []),
          ]} />
        </Card>
        <Card id="registrations" title="Course registrations">
          {student.registrations.length === 0 ? <Empty icon={BookOpenCheck} title="No course registrations yet">They appear here once the student registers in E-Learning.</Empty> : (
            <ul className="divide-y divide-gray-200">
              {student.registrations.map((row) => {
                const status = REGISTRATION[row.status];
                return (
                  <li key={row.id} className="py-5">
                    <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="font-semibold text-gray-900">{row.period}</h3><Pill color={status?.color ?? "grey"}>{status?.label ?? row.status}</Pill></div>
                    <ul className="mt-2 space-y-1 text-sm text-gray-600">{row.courses.map((course) => <li key={course.code}><span className="font-medium text-gray-900">{course.code}</span> {course.title}</li>)}</ul>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
        <Activity url={`/institution-admin/students/${id}/activity`} about={STUDENT_ACTIVITY} />
      </Page>
      {deleting && <DeletePerson kind="students" person={person} onClose={() => setDeleting(false)} onDone={() => router.push(PAGE_HREF.students)} />}
    </>
  );
}
