"use client";
// Everything the university has about one lecturer, the courses they teach, and what they did and when.
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import { BookOpen, UserX } from "lucide-react";
import api from "@/lib/http/axios";
import { LoadingRegion } from "@/components/skeletons";
import type { StaffDetails } from "@/services/institutions/school-admin/staff-details.service";
import { PAGE_HREF } from "./pages";
import { STAFF_ACTIVITY, StaffDetailsBones } from "./PersonBones";
import { Activity, Details, day, moment } from "./PersonParts";
import DapuDialog from "./DapuDialog";
import DeletePerson from "./DeletePerson";
import { BackLink, Card, Empty, LoadFailed, Page, Pill, loadFailed, primaryButton, secondaryButton } from "./ui";

const statusOf = (account: StaffDetails["account"]) =>
  !account ? { color: "orange", label: "Not signed up" } as const : account.closed ? { color: "grey", label: "Account closed" } as const
    : account.approved ? { color: "green", label: "Signed up" } as const : { color: "orange", label: "Not approved" } as const;

export default function StaffDetailsSection({ id }: { id: string }) {
  const router = useRouter();
  const [attempt, setAttempt] = useState(0);
  const [staff, setStaff] = useState<StaffDetails | null>(null);
  const [failed, setFailed] = useState<"gone" | "error" | null>(null);
  const [asking, setAsking] = useState<"delete" | "dapu" | null>(null);
  useEffect(() => {
    let left = false;
    api.get<StaffDetails>(`/institution-admin/staff-list/${id}`)
      .then(({ data }) => { if (left) return; setStaff(data); setFailed(null); })
      .catch((err) => { if (left) return; if (isAxiosError(err) && err.response?.status === 404) { setFailed("gone"); return; } setFailed("error"); loadFailed("this lecturer", err); });
    return () => { left = true; };
  }, [id, attempt]);

  const back = <BackLink href={PAGE_HREF.directory}>All staff</BackLink>;
  if (failed && !staff) return (
    <>{back}<Card id="staff" title="Lecturer">{failed === "gone" ? <Empty icon={UserX} title="This lecturer isn't on your list">They may have been deleted.</Empty> : <LoadFailed onRetry={() => { setFailed(null); setAttempt(attempt + 1); }} />}</Card></>
  );
  if (!staff) return <LoadingRegion label="Loading lecturer"><StaffDetailsBones /></LoadingRegion>;

  const { account, role } = staff, status = statusOf(account);
  // A HOD can't be DAPU too, and it needs a working account.
  const canBeDapu = account?.approved && !account.closed && role !== "HOD";
  return (
    <>
      {back}
      <Page title={staff.name} description={staff.email ?? "No school email yet"}
        side={(
          <div data-below className="flex shrink-0 flex-wrap gap-2.5 max-sm:w-full">
            {canBeDapu && <button type="button" className={secondaryButton} onClick={() => setAsking("dapu")}>{role === "DAPU" ? "Remove DAPU" : "Make DAPU"}</button>}
            <button type="button" className={secondaryButton} onClick={() => setAsking("delete")}>Delete</button>
            <Link href={`${PAGE_HREF.directory}/${id}/edit`} className={primaryButton}>Edit</Link>
          </div>
        )}>
        <Card id="details" title="Details" side={<Pill color={status.color}>{status.label}</Pill>}>
          <Details rows={[
            ["First name", staff.firstName], ["Last name", staff.lastName], ["Other names", staff.otherNames],
            ["School email", staff.email], ["Staff ID", staff.staffId], ["Role", staff.hodOf ? `HOD of ${staff.hodOf}` : role],
            ["College", staff.college], ["Department", staff.department], ["Added to the list", day(staff.addedAt)],
            ...(staff.advises.length ? [["Level adviser for", staff.advises.join("; ")]] as [string, ReactNode][] : []),
            ...(account ? [["Signed up", day(account.joinedAt)], ["Last sign-in", account.lastSignIn ? moment(account.lastSignIn.at) : "None recorded yet"]] as [string, ReactNode][] : []),
          ]} />
        </Card>
        <Card id="courses" title="Courses they teach">
          {staff.courses.length === 0 ? <Empty icon={BookOpen} title="No courses yet">They appear here once the HOD gives them courses.</Empty> : (
            <ul className="divide-y divide-gray-200">
              {staff.courses.map((row) => (
                <li key={row.period} className="py-5">
                  <h3 className="font-semibold text-gray-900">{row.period}</h3>
                  <ul className="mt-2 space-y-1 text-sm text-gray-600">{row.courses.map((course) => <li key={course.code}><span className="font-medium text-gray-900">{course.code}</span> {course.title}</li>)}</ul>
                </li>
              ))}
            </ul>
          )}
        </Card>
        {/* Read again after DAPU is given or taken away, so that shows too. */}
        <Activity key={attempt} url={`/institution-admin/staff-list/${id}/activity`} about={STAFF_ACTIVITY} />
      </Page>
      {asking === "dapu" && <DapuDialog person={staff} onClose={() => setAsking(null)} onDone={() => { setAsking(null); setAttempt((n) => n + 1); }} />}
      {asking === "delete" && <DeletePerson kind="staff" person={{ id, name: staff.name, joinedAt: account?.joinedAt ?? null }} onClose={() => setAsking(null)} onDone={() => router.push(PAGE_HREF.directory)} />}
    </>
  );
}
